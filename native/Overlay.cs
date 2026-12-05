using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Windows.Forms;

// "DSH is using your computer" indicator, modelled on Codex's overlays:
//   * Display Overlay  - a breathing accent border around the whole virtual screen
//                        (Codex: "border size breath" / "border offset breath")
//   * Cursor Overlay   - a virtual cursor that glides to every pointer action, with
//                        optional suppression of the real system cursor
//   * Esc              - kill switch; writes a cancel file the helper checks before
//                        it injects anything
// Everything is layered, per-pixel alpha, click-through and never takes focus.
public static class OverlayRules
{
    public static bool IsPhysicalEscape(int virtualKey, int flags)
    {
        return virtualKey == 0x1B && (flags & 0x10) == 0;
    }
    public static DateTime LeaseDeadline(string value, DateTime fallback)
    {
        long ticks;
        if (!long.TryParse(value, out ticks) || ticks < DateTime.MinValue.Ticks || ticks > DateTime.MaxValue.Ticks)
            return fallback;
        return new DateTime(ticks, DateTimeKind.Utc);
    }
}

public sealed class Config
{
    public static string CancelFile = "";
    public static string CursorFile = "";
    public static string LeaseFile = "";
    public static string AccentHex = "#3f7fd8";
    public static string Title = "DeepSeek is using your computer";
    public static string Hint = "Esc to stop";
    public static bool SuppressCursor = false;
    public static int OwnerPid = 0;
    public static int Corner1 = 0; // unused placeholder kept for arg compatibility
    public static Color Accent = Color.FromArgb(63, 127, 216);
}

public static class Native
{
    [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X, Y; }
    [StructLayout(LayoutKind.Sequential)] public struct SIZE { public int CX, CY; }
    [StructLayout(LayoutKind.Sequential, Pack = 1)]
    public struct BLENDFUNCTION { public byte BlendOp; public byte BlendFlags; public byte SourceConstantAlpha; public byte AlphaFormat; }
    [StructLayout(LayoutKind.Sequential)] public struct BITMAPINFOHEADER
    {
        public uint Size; public int Width, Height; public ushort Planes, BitCount;
        public uint Compression, SizeImage; public int XPelsPerMeter, YPelsPerMeter;
        public uint ClrUsed, ClrImportant;
    }
    [StructLayout(LayoutKind.Sequential)] public struct BITMAPINFO { public BITMAPINFOHEADER Header; public uint Colors; }

    [DllImport("user32.dll")] public static extern bool UpdateLayeredWindow(IntPtr hwnd, IntPtr hdcDst, ref POINT pptDst, ref SIZE psize, IntPtr hdcSrc, ref POINT pptSrc, int crKey, ref BLENDFUNCTION pblend, int dwFlags);
    [DllImport("user32.dll")] public static extern IntPtr GetDC(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern int ReleaseDC(IntPtr hWnd, IntPtr hDC);
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int x, int y, int cx, int cy, uint flags);
    [DllImport("gdi32.dll")] public static extern IntPtr CreateCompatibleDC(IntPtr hdc);
    [DllImport("gdi32.dll")] public static extern bool DeleteDC(IntPtr hdc);
    [DllImport("gdi32.dll")] public static extern IntPtr SelectObject(IntPtr hdc, IntPtr h);
    [DllImport("gdi32.dll")] public static extern bool DeleteObject(IntPtr h);
    [DllImport("gdi32.dll", SetLastError = true)] public static extern IntPtr CreateDIBSection(IntPtr dc, ref BITMAPINFO info, uint usage, out IntPtr bits, IntPtr section, uint offset);
    [DllImport("user32.dll")] public static extern IntPtr SetSystemCursor(IntPtr hcur, uint id);
    [DllImport("user32.dll")] public static extern bool SystemParametersInfo(uint action, uint param, IntPtr pv, uint winIni);
    [DllImport("user32.dll")] public static extern IntPtr CreateCursor(IntPtr inst, int x, int y, int w, int h, byte[] andMask, byte[] xorMask);
    [DllImport("user32.dll")] public static extern IntPtr CopyIcon(IntPtr hIcon);
    [DllImport("user32.dll")] public static extern bool DestroyCursor(IntPtr hCursor);

    public static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);
    public const uint SWP_NOSIZE = 0x0001, SWP_NOMOVE = 0x0002, SWP_NOACTIVATE = 0x0010, SWP_SHOWWINDOW = 0x0040;
    public const int ULW_ALPHA = 2;
    public const uint SPI_SETCURSORS = 0x0057;

    public static void ApplyLayered(Form form, Bitmap surface)
    {
        IntPtr screenDc = GetDC(IntPtr.Zero);
        IntPtr memDc = IntPtr.Zero, hBitmap = IntPtr.Zero, oldBitmap = IntPtr.Zero;
        try
        {
            // UpdateLayeredWindow requires premultiplied BGRA. A DIB preserves the
            // full alpha ramp instead of flattening transparent gradient endpoints.
            BITMAPINFO info = new BITMAPINFO();
            info.Header.Size = (uint)Marshal.SizeOf(typeof(BITMAPINFOHEADER));
            info.Header.Width = surface.Width; info.Header.Height = -surface.Height;
            info.Header.Planes = 1; info.Header.BitCount = 32;
            IntPtr bits;
            hBitmap = CreateDIBSection(screenDc, ref info, 0, out bits, IntPtr.Zero, 0);
            if (hBitmap == IntPtr.Zero || bits == IntPtr.Zero) throw new System.ComponentModel.Win32Exception(Marshal.GetLastWin32Error());
            byte[] pixels = new byte[surface.Width * surface.Height * 4];
            BitmapData source = surface.LockBits(new Rectangle(0, 0, surface.Width, surface.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            try
            {
                int rowBytes = surface.Width * 4;
                for (int y = 0; y < surface.Height; y++) Marshal.Copy(IntPtr.Add(source.Scan0, y * source.Stride), pixels, y * rowBytes, rowBytes);
            }
            finally { surface.UnlockBits(source); }
            for (int p = 0; p < pixels.Length; p += 4)
            {
                int alpha = pixels[p + 3];
                pixels[p] = (byte)((pixels[p] * alpha + 127) / 255);
                pixels[p + 1] = (byte)((pixels[p + 1] * alpha + 127) / 255);
                pixels[p + 2] = (byte)((pixels[p + 2] * alpha + 127) / 255);
            }
            Marshal.Copy(pixels, 0, bits, pixels.Length);
            memDc = CreateCompatibleDC(screenDc);
            oldBitmap = SelectObject(memDc, hBitmap);
            POINT dst = new POINT { X = form.Left, Y = form.Top };
            POINT src = new POINT { X = 0, Y = 0 };
            SIZE size = new SIZE { CX = surface.Width, CY = surface.Height };
            BLENDFUNCTION blend = new BLENDFUNCTION { BlendOp = 0, BlendFlags = 0, SourceConstantAlpha = 255, AlphaFormat = 1 };
            UpdateLayeredWindow(form.Handle, screenDc, ref dst, ref size, memDc, ref src, 0, ref blend, ULW_ALPHA);
        }
        finally
        {
            if (oldBitmap != IntPtr.Zero) SelectObject(memDc, oldBitmap);
            if (hBitmap != IntPtr.Zero) DeleteObject(hBitmap);
            if (memDc != IntPtr.Zero) DeleteDC(memDc);
            ReleaseDC(IntPtr.Zero, screenDc);
        }
    }

    public static void Raise(Form form)
    {
        try { SetWindowPos(form.Handle, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_SHOWWINDOW); } catch { }
    }

    /// Path of the "cursors are hidden" flag. It carries our PID so a long-lived
    /// supervisor can tell "the overlay is still hiding them" from "the overlay died
    /// and left the desktop without a pointer".
    public static string CursorFlagPath()
    {
        string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "dsh-computer-use");
        return Path.Combine(dir, "cursor-hidden.flag");
    }

    static IntPtr _blankCursor;

    public static void SuppressSystemCursors(bool suppress)
    {
        try
        {
            if (!suppress)
            {
                SystemParametersInfo(SPI_SETCURSORS, 0, IntPtr.Zero, 0);
                try { File.Delete(CursorFlagPath()); } catch { }
                if (_blankCursor != IntPtr.Zero) { try { DestroyCursor(_blankCursor); } catch { } _blankCursor = IntPtr.Zero; }
                return;
            }
            // Cache the blank cursor: Windows resets the cursors on resume, display
            // change and some logins, so the controller calls this again periodically
            // (Codex calls the same "system cursor re-suppression").
            if (_blankCursor == IntPtr.Zero)
            {
                byte[] andMask = new byte[128];
                byte[] xorMask = new byte[128];
                for (int i = 0; i < andMask.Length; i++) andMask[i] = 0xFF;
                _blankCursor = CreateCursor(IntPtr.Zero, 0, 0, 32, 32, andMask, xorMask);
            }
            IntPtr blank = _blankCursor;
            if (blank == IntPtr.Zero) return;
            uint[] ids = new uint[] { 32512, 32513, 32514, 32515, 32516, 32631, 32640, 32641, 32642, 32643, 32644, 32645, 32646, 32648, 32649, 32650, 32651, 32671 };
            foreach (uint id in ids) SetSystemCursor(CopyIcon(blank), id);
            try
            {
                Directory.CreateDirectory(Path.GetDirectoryName(CursorFlagPath()));
                File.WriteAllText(CursorFlagPath(), System.Diagnostics.Process.GetCurrentProcess().Id.ToString());
            }
            catch { }
        }
        catch { }
    }
}

public sealed class CursorForm : Form
{
    public PointF Position = new PointF(-2000, -2000);
    public PointF Target = new PointF(-2000, -2000);
    public DateTime Last = DateTime.MinValue;
    public bool Live = false;
    float pulse = 0f;
    const int Box = 96;

    public CursorForm()
    {
        FormBorderStyle = FormBorderStyle.None;
        ShowInTaskbar = false;
        TopMost = true;
        StartPosition = FormStartPosition.Manual;
        Size = new Size(Box, Box);
        BackColor = Color.Black;
        SetStyle(ControlStyles.Opaque, true);
    }

    protected override bool ShowWithoutActivation { get { return true; } }
    protected override void OnPaint(PaintEventArgs e) { }
    protected override void OnPaintBackground(PaintEventArgs e) { }

    protected override CreateParams CreateParams
    {
        get
        {
            CreateParams cp = base.CreateParams;
            cp.ExStyle |= 0x00080000 | 0x00000020 | 0x00000080 | 0x08000000 | 0x00000008;
            return cp;
        }
    }

    public void Aim(float x, float y)
    {
        Target = new PointF(x, y);
        if (!Live) { Position = Target; Live = true; }
    }

    public void Tick(double idleMs)
    {
        Position = Target;
        pulse = (float)((Math.Sin(DateTime.UtcNow.Ticks / 900000.0) + 1.0) / 2.0);
        double fade = 1.0; // stays visible for the whole overlay lifetime
        Left = (int)Position.X - Box / 2;
        Top = (int)Position.Y - Box / 2;

        using (Bitmap surface = new Bitmap(Box, Box, PixelFormat.Format32bppArgb))
        {
            using (Graphics g = Graphics.FromImage(surface))
            {
                g.Clear(Color.Transparent);
                g.SmoothingMode = SmoothingMode.AntiAlias;
                int alpha = (int)(255 * fade);
                // Arrow tip is the physical click point (the centre of the form).
                float cx = Box / 2f + 9f, cy = Box / 2f + 17f;

                // very soft halo so the pointer reads on busy backgrounds
                using (GraphicsPath haloPath = new GraphicsPath())
                {
                    haloPath.AddEllipse(Box / 2f - 32f, Box / 2f - 32f, 64f, 64f);
                    using (PathGradientBrush halo = new PathGradientBrush(haloPath))
                    {
                        halo.CenterColor = Color.FromArgb((int)(alpha * 0.32), Config.Accent);
                        halo.SurroundColors = new Color[] { Color.FromArgb(0, Config.Accent) };
                        g.FillPath(halo, haloPath);
                    }
                }

                // classic pointer, drawn with a dark outline and a soft drop shadow
                PointF[] arrow = new PointF[] {
                    new PointF(cx - 9f, cy - 17f),
                    new PointF(cx - 9f, cy + 11f),
                    new PointF(cx - 3.5f, cy + 5.5f),
                    new PointF(cx + 0.5f, cy + 15f),
                    new PointF(cx + 5f, cy + 13f),
                    new PointF(cx + 1f, cy + 3.5f),
                    new PointF(cx + 8f, cy + 3.5f),
                };
                for (int pass = 3; pass >= 1; pass--)
                {
                    using (SolidBrush shadow = new SolidBrush(Color.FromArgb((int)(alpha * 0.10), 0, 0, 0)))
                    using (Matrix m = new Matrix())
                    {
                        m.Translate(pass * 0.8f, pass * 0.9f);
                        GraphicsPath shifted = new GraphicsPath();
                        shifted.AddPolygon(arrow);
                        shifted.Transform(m);
                        g.FillPath(shadow, shifted);
                        shifted.Dispose();
                    }
                }
                using (SolidBrush fill = new SolidBrush(Color.FromArgb(alpha, 20, 24, 30)))
                    g.FillPolygon(fill, arrow);
                using (Pen outline = new Pen(Color.FromArgb(alpha, 255, 255, 255), 1.5f))
                {
                    outline.LineJoin = LineJoin.Round;
                    g.DrawPolygon(outline, arrow);
                }
            }
            if (!Visible) Show();
            Native.ApplyLayered(this, surface);
        }
    }
}

/// Top-centred activity pill with a status dot, message and Escape keycap.
public abstract class LayeredOverlayForm : Form
{
    protected LayeredOverlayForm()
    {
        FormBorderStyle = FormBorderStyle.None;
        ShowInTaskbar = false; TopMost = true;
        StartPosition = FormStartPosition.Manual;
        SetStyle(ControlStyles.Opaque, true);
    }
    protected override bool ShowWithoutActivation { get { return true; } }
    protected override void OnPaint(PaintEventArgs e) { }
    protected override void OnPaintBackground(PaintEventArgs e) { }
    protected override CreateParams CreateParams
    {
        get { CreateParams cp = base.CreateParams; cp.ExStyle |= 0x00080000 | 0x00000020 | 0x00000080 | 0x08000000 | 0x00000008; return cp; }
    }
    protected void Present(Bitmap surface)
    {
        Size = surface.Size;
        if (!Visible) Show();
        Native.ApplyLayered(this, surface);
    }
}

public sealed class ChipForm : LayeredOverlayForm
{
    int _lastPhase = -1;
    Rectangle _lastScreen;
    string _lastTitle, _lastHint;
    public void Render(double phase, Rectangle screen)
    {
        int bucket = (int)Math.Round(phase * 15);
        if (bucket == _lastPhase && screen == _lastScreen && Config.Title == _lastTitle && Config.Hint == _lastHint) return;
        _lastPhase = bucket; _lastScreen = screen; _lastTitle = Config.Title; _lastHint = Config.Hint;
        using (Bitmap surface = OverlayVisuals.Chip(phase, Config.Title, Config.Hint))
        {
            Location = new Point(screen.Left + (screen.Width - surface.Width) / 2, screen.Top + 18);
            Present(surface);
        }
    }
}

public sealed class StripForm : LayeredOverlayForm
{
    public void RenderEdge(int width, int height, bool horizontal, bool flip, double phase)
    {
        if (width <= 0 || height <= 0) return;
        using (Bitmap surface = OverlayVisuals.Edge(width, height, horizontal, flip, phase)) Present(surface);
    }
}

public sealed class CornerForm : LayeredOverlayForm
{
    public void RenderCorner(int size, int radius, int quadrant, double phase)
    {
        using (Bitmap surface = OverlayVisuals.Corner(size, radius, quadrant, phase)) Present(surface);
    }
}

internal sealed class DisplayFrame : IDisposable
{
    readonly StripForm top = new StripForm(), bottom = new StripForm(), left = new StripForm(), right = new StripForm();
    readonly CornerForm c0 = new CornerForm(), c1 = new CornerForm(), c2 = new CornerForm(), c3 = new CornerForm();
    public readonly Rectangle Bounds;
    public DisplayFrame(Rectangle bounds) { Bounds = bounds; }
    int _lastPhase = -1;
    public void Render(double phase)
    {
        int bucket = (int)Math.Round(phase * 15);
        if (bucket == _lastPhase) return;
        _lastPhase = bucket;
        phase = bucket / 15.0;
        int radius = OverlayVisuals.CornerRadius, depth = OverlayVisuals.BorderDepth, size = radius + depth;
        int x = Bounds.Left, y = Bounds.Top, w = Bounds.Width, h = Bounds.Height;
        top.Location = new Point(x + size, y); top.RenderEdge(w - size * 2, depth, true, false, phase);
        bottom.Location = new Point(x + size, y + h - depth); bottom.RenderEdge(w - size * 2, depth, true, true, phase);
        left.Location = new Point(x, y + size); left.RenderEdge(depth, h - size * 2, false, false, phase);
        right.Location = new Point(x + w - depth, y + size); right.RenderEdge(depth, h - size * 2, false, true, phase);
        c0.Location = new Point(x, y); c0.RenderCorner(size, radius, 0, phase);
        c1.Location = new Point(x + w - size, y); c1.RenderCorner(size, radius, 1, phase);
        c2.Location = new Point(x + w - size, y + h - size); c2.RenderCorner(size, radius, 2, phase);
        c3.Location = new Point(x, y + h - size); c3.RenderCorner(size, radius, 3, phase);
    }
    public void Raise()
    {
        foreach (Form form in new Form[] { top, bottom, left, right, c0, c1, c2, c3 }) Native.Raise(form);
    }
    public void Dispose()
    {
        foreach (Form form in new Form[] { top, bottom, left, right, c0, c1, c2, c3 }) { form.Close(); form.Dispose(); }
    }
}

internal sealed class Controller : ApplicationContext
{
    readonly System.Windows.Forms.Timer _timer = new System.Windows.Forms.Timer();
    readonly List<DisplayFrame> _frames = new List<DisplayFrame>();
    readonly ChipForm _chip = new ChipForm();
    readonly CursorForm _cursor = new CursorForm();
    readonly int _ttlMs;
    DateTime _deadline;
    int _tick;
    LowLevelKeyboardProc _hookProc;
    IntPtr _hook;

    [DllImport("user32.dll")] static extern IntPtr SetWindowsHookEx(int idHook, LowLevelKeyboardProc lpfn, IntPtr hMod, uint dwThreadId);
    [DllImport("user32.dll")] static extern bool UnhookWindowsHookEx(IntPtr hhk);
    [DllImport("user32.dll")] static extern IntPtr CallNextHookEx(IntPtr hhk, int nCode, IntPtr wParam, IntPtr lParam);
    [DllImport("user32.dll")] static extern bool GetCursorPos(out PointNative pt);
    [StructLayout(LayoutKind.Sequential)] struct PointNative { public int X, Y; }
    delegate IntPtr LowLevelKeyboardProc(int nCode, IntPtr wParam, IntPtr lParam);

    public Controller(int ttlMs)
    {
        _ttlMs = ttlMs;
        _deadline = DateTime.UtcNow.AddMilliseconds(ttlMs);
        _hookProc = Hook;
        _hook = SetWindowsHookEx(13, _hookProc, IntPtr.Zero, 0);
        _timer.Interval = 16;
        _timer.Tick += (s, e) => Tick();
        _timer.Start();
        Tick();
    }

    IntPtr Hook(int nCode, IntPtr wParam, IntPtr lParam)
    {
        if (nCode >= 0 && (wParam == (IntPtr)0x0100 || wParam == (IntPtr)0x0104))
        {
            int vk = Marshal.ReadInt32(lParam);
            int flags = Marshal.ReadInt32(lParam, 8);
            if (OverlayRules.IsPhysicalEscape(vk, flags))
            {
                try { if (Config.CancelFile.Length > 0) File.WriteAllText(Config.CancelFile, "cancelled " + DateTime.Now.ToString("o")); } catch { }
                try { ExitThreadCore(); } catch { }
            }
        }
        return CallNextHookEx(_hook, nCode, wParam, lParam);
    }

    void Tick()
    {
        _tick++;
        if (Config.OwnerPid > 0)
        {
            try { if (System.Diagnostics.Process.GetProcessById(Config.OwnerPid).HasExited) { ExitThreadCore(); return; } }
            catch { ExitThreadCore(); return; }
        }
        try
        {
            if (Config.LeaseFile.Length > 0 && File.Exists(Config.LeaseFile))
                _deadline = OverlayRules.LeaseDeadline(NativeFiles.ReadText(Config.LeaseFile), _deadline);
        }
        catch { /* A partial lease write retains the last known deadline. */ }
        if (DateTime.UtcNow > _deadline) { ExitThreadCore(); return; }

        Screen[] displays = Screen.AllScreens;
        bool topologyChanged = displays.Length != _frames.Count;
        for (int i = 0; !topologyChanged && i < displays.Length; i++) topologyChanged = displays[i].Bounds != _frames[i].Bounds;
        if (topologyChanged)
        {
            foreach (DisplayFrame frame in _frames) frame.Dispose();
            _frames.Clear();
            foreach (Screen display in displays) _frames.Add(new DisplayFrame(display.Bounds));
        }
        Rectangle screen = Screen.PrimaryScreen.Bounds;
        // Slow 3.2s breath; the core stays strong even at the dimmest phase.
        double phase = (Math.Sin(DateTime.UtcNow.TimeOfDay.TotalSeconds * Math.PI * 2 / 3.2 - 1.57) + 1.0) / 2.0;
        foreach (DisplayFrame frame in _frames) frame.Render(phase);

        if (_tick % 25 == 0)
        {
            foreach (DisplayFrame frame in _frames) frame.Raise();
            Native.Raise(_chip);
            Native.Raise(_cursor);
        }

        _chip.Render(phase, screen);

        // virtual cursor stands in for the real pointer while the overlay is up
        try
        {
            if (Config.CursorFile.Length > 0 && File.Exists(Config.CursorFile))
            {
                string raw = File.ReadAllText(Config.CursorFile).Trim();
                string[] parts = raw.Split(',');
                if (parts.Length >= 3)
                {
                    DateTime stamp = new DateTime(long.Parse(parts[2]));
                    if (stamp > _cursor.Last)
                    {
                        _cursor.Last = stamp;
                        _cursor.Aim(float.Parse(parts[0], System.Globalization.CultureInfo.InvariantCulture),
                                    float.Parse(parts[1], System.Globalization.CultureInfo.InvariantCulture));
                    }
                }
            }
        }
        catch { }

        // Windows restores the real cursors on resume / display change; put the blank
        // ones back while the indicator is up (Codex: "schedule system cursor re-suppression").
        if (Config.SuppressCursor && _tick % 40 == 0) Native.SuppressSystemCursors(true);

        if (!_cursor.Live)
        {
            PointNative p;
            if (GetCursorPos(out p)) { _cursor.Position = new PointF(p.X, p.Y); _cursor.Target = _cursor.Position; }
            _cursor.Live = true;
        }
        _cursor.Tick(0);
    }

    protected override void ExitThreadCore()
    {
        try { _timer.Stop(); } catch { }
        try { if (_hook != IntPtr.Zero) UnhookWindowsHookEx(_hook); } catch { }
        try
        {
            foreach (DisplayFrame frame in _frames) frame.Dispose();
            _frames.Clear();
            _chip.Close(); _cursor.Close();
        }
        catch { }
        Native.SuppressSystemCursors(false);
        base.ExitThreadCore();
    }
}

internal static class Program
{
    [DllImport("user32.dll")] private static extern bool SetProcessDpiAwarenessContext(IntPtr ctx);
    [DllImport("user32.dll")] private static extern bool SetProcessDPIAware();

    [STAThread]
    private static void Main(string[] args)
    {
        // Per-monitor-v2: without this the process is DPI-virtualized, so a 1707x1067
        // logical screen is scaled onto a 2560x1600 physical one - the frame gets blurry,
        // sized wrong, and action coordinates land in the wrong place.
        try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch { }
        try { SetProcessDPIAware(); } catch { }

        // Guard mode: wait for the owner, then restore the cursors. This must run before
        // anything else - a guard that reached the suppression block would hide the
        // cursors again and spawn another guard, and the chain would never stop.
        int guardIndex = Array.IndexOf(args, "--cursor-guard");
        if (guardIndex >= 0 && args.Length > guardIndex + 1)
        {
            int ownerPid;
            if (int.TryParse(args[guardIndex + 1], out ownerPid) && ownerPid != System.Diagnostics.Process.GetCurrentProcess().Id)
            {
                try
                {
                    System.Diagnostics.Process owner = System.Diagnostics.Process.GetProcessById(ownerPid);
                    owner.WaitForExit(600000); // hard cap: a guard never lives forever
                }
                catch { /* owner already gone */ }
                // Only clean up our own owner's suppression: a newer overlay may have
                // taken over the cursors in the meantime, and restoring them here would
                // make the real pointer reappear under a live indicator.
                bool ours = false;
                try
                {
                    string flagPath = Native.CursorFlagPath();
                    ours = File.Exists(flagPath) && File.ReadAllText(flagPath).Trim() == ownerPid.ToString();
                }
                catch { }
                if (ours) Native.SuppressSystemCursors(false);
            }
            return;
        }

        int ttlMs = 20000;
        for (int i = 0; i < args.Length - 1; i++)
        {
            string a = args[i];
            if (a == "--cancel-file") Config.CancelFile = args[i + 1];
            else if (a == "--lease-file") Config.LeaseFile = args[i + 1];
            else if (a == "--cursor-file") Config.CursorFile = args[i + 1];
            else if (a == "--accent") Config.AccentHex = args[i + 1];
            else if (a == "--text") Config.Title = args[i + 1];
            else if (a == "--hint") Config.Hint = args[i + 1];
            else if (a == "--ttl-ms") int.TryParse(args[i + 1], out ttlMs);
            else if (a == "--owner-pid") int.TryParse(args[i + 1], out Config.OwnerPid);
        }
        Config.SuppressCursor = true;                                   // Codex default
        for (int i = 0; i < args.Length; i++) if (args[i] == "--no-suppress-cursor") Config.SuppressCursor = false;
        try { Config.Accent = ColorTranslator.FromHtml(Config.AccentHex); } catch { }

        if (Config.SuppressCursor)
        {
            Native.SuppressSystemCursors(true);
            AppDomain.CurrentDomain.ProcessExit += (s, e) => Native.SuppressSystemCursors(false);
            try
            {
                System.Diagnostics.ProcessStartInfo guard = new System.Diagnostics.ProcessStartInfo(
                    System.Reflection.Assembly.GetExecutingAssembly().Location,
                    "--cursor-guard " + System.Diagnostics.Process.GetCurrentProcess().Id);
                guard.UseShellExecute = false;
                guard.CreateNoWindow = true;
                System.Diagnostics.Process.Start(guard);
            }
            catch { /* the helper watchdog still covers us */ }
        }

        Application.EnableVisualStyles();
        Application.Run(new Controller(ttlMs));
        Native.SuppressSystemCursors(false);
    }
}
