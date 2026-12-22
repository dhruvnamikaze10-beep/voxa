// Voxa desktop launcher (C# 5 / .NET Framework 4 — compiles with the csc.exe built into Windows).
// The whole web app is embedded as resources. The launcher serves it on
// http://localhost:<port>/ and opens it in a Microsoft Edge (or Chrome) app
// window, which has full Web Speech support (voice coach + speech recognition).
// When the app window is closed, the launcher exits.

using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Voxa")]
[assembly: AssemblyProduct("Voxa")]
[assembly: AssemblyDescription("Voxa: speak a new language")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

static class VoxaLauncher
{
    // Fixed ports keep the browser origin stable, so saved progress (localStorage) persists between runs.
    static readonly int[] Ports = { 47823, 47824, 47825, 47826, 47827 };
    const string PingPath = "/__voxa_ping";
    const string PingReply = "voxa-ok";

    static readonly Dictionary<string, byte[]> Files = new Dictionary<string, byte[]>(StringComparer.OrdinalIgnoreCase);

    static readonly Dictionary<string, string> Mime = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        { ".html", "text/html; charset=utf-8" },
        { ".js", "text/javascript; charset=utf-8" },
        { ".mjs", "text/javascript; charset=utf-8" },
        { ".css", "text/css; charset=utf-8" },
        { ".json", "application/json" },
        { ".webmanifest", "application/manifest+json" },
        { ".svg", "image/svg+xml" },
        { ".png", "image/png" },
        { ".jpg", "image/jpeg" },
        { ".ico", "image/x-icon" },
        { ".woff2", "font/woff2" },
        { ".woff", "font/woff" },
        { ".txt", "text/plain; charset=utf-8" },
        { ".map", "application/json" },
        { ".mp3", "audio/mpeg" },
    };

    [STAThread]
    static int Main()
    {
        try
        {
            LoadEmbeddedFiles();
            if (!Files.ContainsKey("index.html"))
            {
                MessageBox.Show("Voxa is damaged: the app files are missing. Please download it again.", "Voxa", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }

            int port;
            TcpListener listener = StartServer(out port);
            if (listener == null)
            {
                // Maybe Voxa is already running: just open another window to it.
                int running = FindRunningInstance();
                if (running > 0)
                {
                    OpenWindow(Url(running), false);
                    return 0;
                }
                MessageBox.Show("Voxa could not start: ports 47823–47827 are all in use.", "Voxa", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }

            Thread serverThread = new Thread(delegate () { AcceptLoop(listener); });
            serverThread.IsBackground = true;
            serverThread.Start();

            OpenWindow(Url(port), true);
            listener.Stop();
            return 0;
        }
        catch (Exception ex)
        {
            MessageBox.Show("Voxa hit an unexpected error:\n\n" + ex.Message, "Voxa", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }

    static string Url(int port)
    {
        return "http://localhost:" + port + "/";
    }

    // ── Embedded files ──────────────────────────────────────────────────────

    static void LoadEmbeddedFiles()
    {
        Assembly asm = Assembly.GetExecutingAssembly();
        const string prefix = "app/";
        foreach (string name in asm.GetManifestResourceNames())
        {
            if (!name.StartsWith(prefix, StringComparison.Ordinal)) continue;
            using (Stream s = asm.GetManifestResourceStream(name))
            using (MemoryStream ms = new MemoryStream())
            {
                s.CopyTo(ms);
                Files[name.Substring(prefix.Length)] = ms.ToArray();
            }
        }
    }

    // ── HTTP server (minimal, GET/HEAD only, loopback only) ──────────────────

    static TcpListener StartServer(out int port)
    {
        foreach (int p in Ports)
        {
            try
            {
                TcpListener l = new TcpListener(IPAddress.Loopback, p);
                l.Start();
                port = p;
                return l;
            }
            catch (SocketException) { }
        }
        port = 0;
        return null;
    }

    static int FindRunningInstance()
    {
        foreach (int p in Ports)
        {
            try
            {
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create("http://127.0.0.1:" + p + PingPath);
                req.Timeout = 800;
                using (WebResponse res = req.GetResponse())
                using (StreamReader r = new StreamReader(res.GetResponseStream()))
                {
                    if (r.ReadToEnd().Trim() == PingReply) return p;
                }
            }
            catch (Exception) { }
        }
        return 0;
    }

    static void AcceptLoop(TcpListener listener)
    {
        while (true)
        {
            TcpClient client;
            try { client = listener.AcceptTcpClient(); }
            catch (Exception) { return; }
            ThreadPool.QueueUserWorkItem(delegate (object c) { Handle((TcpClient)c); }, client);
        }
    }

    static void Handle(TcpClient client)
    {
        using (client)
        {
            try
            {
                client.ReceiveTimeout = 10000;
                NetworkStream stream = client.GetStream();
                string requestLine = ReadHeaders(stream);
                if (requestLine == null) return;

                string[] parts = requestLine.Split(' ');
                if (parts.Length < 2) { Write(stream, 400, "Bad Request", "text/plain", Encoding.UTF8.GetBytes("Bad request"), false); return; }
                string method = parts[0];
                bool head = method == "HEAD";
                if (method != "GET" && !head) { Write(stream, 405, "Method Not Allowed", "text/plain", Encoding.UTF8.GetBytes("Method not allowed"), false); return; }

                string path = parts[1];
                int q = path.IndexOfAny(new char[] { '?', '#' });
                if (q >= 0) path = path.Substring(0, q);
                path = Uri.UnescapeDataString(path);

                if (path == PingPath) { Write(stream, 200, "OK", "text/plain", Encoding.UTF8.GetBytes(PingReply), head); return; }

                string key = path.TrimStart('/');
                if (key.Length == 0) key = "index.html";
                if (key.Contains("..")) { Write(stream, 404, "Not Found", "text/plain", Encoding.UTF8.GetBytes("Not found"), head); return; }

                byte[] body;
                if (Files.TryGetValue(key, out body))
                {
                    Write(stream, 200, "OK", ContentType(key), body, head, key.StartsWith("assets/", StringComparison.OrdinalIgnoreCase));
                }
                else if (Path.GetExtension(key).Length == 0)
                {
                    // Client-side route (e.g. /learn, /lesson/x): serve the SPA shell.
                    Write(stream, 200, "OK", ContentType("index.html"), Files["index.html"], head);
                }
                else
                {
                    Write(stream, 404, "Not Found", "text/plain", Encoding.UTF8.GetBytes("Not found"), head);
                }
            }
            catch (Exception) { /* client went away */ }
        }
    }

    static string ReadHeaders(NetworkStream stream)
    {
        StringBuilder sb = new StringBuilder();
        int prev3 = -1, prev2 = -1, prev1 = -1;
        while (sb.Length < 16384)
        {
            int b = stream.ReadByte();
            if (b < 0) return null;
            sb.Append((char)b);
            if (prev3 == '\r' && prev2 == '\n' && prev1 == '\r' && b == '\n') break;
            prev3 = prev2; prev2 = prev1; prev1 = b;
        }
        string all = sb.ToString();
        int eol = all.IndexOf("\r\n", StringComparison.Ordinal);
        return eol > 0 ? all.Substring(0, eol) : null;
    }

    static string ContentType(string key)
    {
        string ext = Path.GetExtension(key);
        string type;
        return Mime.TryGetValue(ext, out type) ? type : "application/octet-stream";
    }

    static void Write(NetworkStream stream, int status, string reason, string contentType, byte[] body, bool headOnly, bool immutable = false)
    {
        StringBuilder h = new StringBuilder();
        h.Append("HTTP/1.1 ").Append(status).Append(' ').Append(reason).Append("\r\n");
        h.Append("Content-Type: ").Append(contentType).Append("\r\n");
        h.Append("Content-Length: ").Append(body.Length).Append("\r\n");
        // Only content-hashed build files under assets/ may be cached forever; everything else
        // (index.html, voice clip indexes and clips) can change when a new exe ships.
        h.Append(immutable ? "Cache-Control: max-age=31536000, immutable\r\n" : "Cache-Control: no-cache\r\n");
        h.Append("X-Content-Type-Options: nosniff\r\n");
        h.Append("Connection: close\r\n\r\n");
        byte[] header = Encoding.ASCII.GetBytes(h.ToString());
        stream.Write(header, 0, header.Length);
        if (!headOnly) stream.Write(body, 0, body.Length);
        stream.Flush();
    }

    // ── App window ──────────────────────────────────────────────────────────

    static string FindBrowser()
    {
        string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
        string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
        string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string[] candidates =
        {
            Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(pf, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(pf, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(local, @"Google\Chrome\Application\chrome.exe"),
        };
        foreach (string c in candidates) if (File.Exists(c)) return c;
        return null;
    }

    /// Opens the app window. When `wait` is true, blocks until the window is closed.
    static void OpenWindow(string url, bool wait)
    {
        string browser = FindBrowser();
        if (browser == null)
        {
            Process.Start(url);
            if (wait)
            {
                MessageBox.Show("Voxa is running in your web browser.\n\nFor the voice coach use Microsoft Edge or Google Chrome.\n\nClick OK to quit Voxa.", "Voxa", MessageBoxButtons.OK, MessageBoxIcon.Information);
            }
            return;
        }

        // A dedicated profile gives Voxa its own window process (so we know when it closes)
        // and keeps progress separate from the user's normal browsing.
        string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Voxa\BrowserProfile");
        Directory.CreateDirectory(profile);
        string args = "--app=" + url +
                      " --user-data-dir=\"" + profile + "\"" +
                      " --no-first-run --no-default-browser-check --disable-features=Translate" +
                      " --window-size=1200,860";
        ProcessStartInfo psi = new ProcessStartInfo(browser, args);
        psi.UseShellExecute = false;
        Process proc = Process.Start(psi);
        if (!wait || proc == null) return;

        proc.WaitForExit();
        // If the profile was already open, the first process hands off and exits at once.
        // Keep serving while any browser process still uses our profile.
        while (ProfileInUse(profile)) Thread.Sleep(1500);
    }

    static bool ProfileInUse(string profile)
    {
        // Chromium holds a "lockfile" in the profile folder while it is running.
        string lockFile = Path.Combine(profile, "lockfile");
        if (!File.Exists(lockFile)) return false;
        try
        {
            using (FileStream fs = File.Open(lockFile, FileMode.Open, FileAccess.ReadWrite, FileShare.None)) { }
            return false; // we could open it exclusively, so nobody holds it
        }
        catch (IOException)
        {
            return true;
        }
        catch (UnauthorizedAccessException)
        {
            return true;
        }
    }
}
