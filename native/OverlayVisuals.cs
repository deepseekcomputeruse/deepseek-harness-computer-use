using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

// Pure bitmap rendering shared by the live layered windows and offline preview.
public static class OverlayVisuals
{
    public const int BorderDepth = 72;
    public const int CornerRadius = 0;
    public const int ChipHeight = 72;

    public static Color BorderColor(double inward, double phase)
    {
        if (inward < 0 || inward >= BorderDepth) return Color.Transparent;
        double t = inward / BorderDepth;
        double light = Math.Pow(t, 0.7);
        int alpha = (int)Math.Round(255 * (0.92 + 0.08 * phase) * Math.Pow(1 - t, 2.1));
        return Color.FromArgb(alpha, (int)(8 + 112 * light), (int)(76 + 132 * light), (int)(174 + 81 * light));
    }

    static Bitmap Pixels(int width, int height, Func<int, int, Color> colorAt)
    {
        Bitmap bitmap = new Bitmap(width, height, PixelFormat.Format32bppArgb);
        BitmapData data = bitmap.LockBits(new Rectangle(0, 0, width, height), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        try
        {
            byte[] bytes = new byte[data.Stride * height];
            for (int y = 0; y < height; y++) for (int x = 0; x < width; x++)
            {
                Color c = colorAt(x, y);
                int p = y * data.Stride + x * 4;
                bytes[p] = c.B; bytes[p + 1] = c.G; bytes[p + 2] = c.R; bytes[p + 3] = c.A;
            }
            Marshal.Copy(bytes, 0, data.Scan0, bytes.Length);
        }
        finally { bitmap.UnlockBits(data); }
        return bitmap;
    }

    public static Bitmap Edge(int width, int height, bool horizontal, bool flip, double phase)
    {
        Color[] ramp = new Color[BorderDepth];
        for (int i = 0; i < ramp.Length; i++) ramp[i] = BorderColor(i, phase);
        return Pixels(width, height, delegate(int x, int y) {
            int d = horizontal ? (flip ? height - 1 - y : y) : (flip ? width - 1 - x : x);
            return d < ramp.Length ? ramp[d] : Color.Transparent;
        });
    }

    public static Bitmap Corner(int size, int radius, int quadrant, double phase)
    {
        return Pixels(size, size, delegate(int px, int py) {
            double x = quadrant == 1 || quadrant == 2 ? size - 1 - px : px;
            double y = quadrant == 2 || quadrant == 3 ? size - 1 - py : py;
            // Square screen corners: neither outer edge has a transparent cutout.
            return BorderColor(Math.Min(x, y), phase);
        });
    }

    static GraphicsPath Rounded(RectangleF r, float radius)
    {
        GraphicsPath path = new GraphicsPath();
        float d = radius * 2;
        path.AddArc(r.X, r.Y, d, d, 180, 90);
        path.AddArc(r.Right - d, r.Y, d, d, 270, 90);
        path.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90);
        path.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
        path.CloseFigure(); return path;
    }

    public static Bitmap Chip(double phase, string message, string hint)
    {
        string tail = hint.StartsWith("Esc ", StringComparison.OrdinalIgnoreCase) ? hint.Substring(4) : hint;
        using (Font strong = new Font("Segoe UI", 22, FontStyle.Regular, GraphicsUnit.Pixel))
        using (Font weak = new Font("Segoe UI", 20, FontStyle.Regular, GraphicsUnit.Pixel))
        using (Font key = new Font("Segoe UI", 18, FontStyle.Bold, GraphicsUnit.Pixel))
        {
            SizeF m, t, k;
            using (Bitmap probe = new Bitmap(1, 1)) using (Graphics g = Graphics.FromImage(probe))
            { m = g.MeasureString(message, strong); t = g.MeasureString(tail, weak); k = g.MeasureString("Esc", key); }
            const int pad = 28, gap = 18, dot = 16, capHeight = 34;
            int keyWidth = (int)Math.Ceiling(k.Width) + 22;
            int width = pad * 2 + dot + gap + (int)Math.Ceiling(m.Width) + gap + keyWidth + 10 + (int)Math.Ceiling(t.Width);
            Bitmap bitmap = new Bitmap(width, ChipHeight, PixelFormat.Format32bppArgb);
            using (Graphics g = Graphics.FromImage(bitmap))
            {
                g.Clear(Color.Transparent);
                g.SmoothingMode = SmoothingMode.AntiAlias;
                g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;
                RectangleF rect = new RectangleF(1, 1, width - 2, ChipHeight - 2);
                using (GraphicsPath shape = Rounded(rect, 12))
                using (LinearGradientBrush fill = new LinearGradientBrush(rect, Color.FromArgb(250, 15, 111, 218), Color.FromArgb(250, 4, 73, 166), LinearGradientMode.Vertical))
                using (Pen edge = new Pen(Color.FromArgb(130, 166, 221, 255), 1.5f))
                { g.FillPath(fill, shape); g.DrawPath(edge, shape); }
                float x = pad, cy = ChipHeight / 2f;
                using (SolidBrush ring = new SolidBrush(Color.FromArgb((int)(65 + phase * 40), 180, 232, 255))) g.FillEllipse(ring, x - 6, cy - 8, 16, 16);
                using (SolidBrush point = new SolidBrush(Color.FromArgb(255, 215, 246, 255))) g.FillEllipse(point, x - 2, cy - 4, 8, 8);
                x += dot + gap;
                using (SolidBrush ink = new SolidBrush(Color.White)) g.DrawString(message, strong, ink, x, cy - m.Height / 2);
                x += m.Width + gap;
                RectangleF cap = new RectangleF(x, cy - capHeight / 2, keyWidth, capHeight);
                using (GraphicsPath shape = Rounded(cap, 7))
                using (SolidBrush fill = new SolidBrush(Color.FromArgb(40, 255, 255, 255)))
                using (Pen outline = new Pen(Color.FromArgb(120, 230, 246, 255), 1))
                { g.FillPath(fill, shape); g.DrawPath(outline, shape); }
                using (StringFormat center = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
                using (SolidBrush ink = new SolidBrush(Color.White)) g.DrawString("Esc", key, ink, cap, center);
                x += keyWidth + 10;
                using (SolidBrush ink = new SolidBrush(Color.FromArgb(245, 238, 248, 255))) g.DrawString(tail, weak, ink, x, cy - t.Height / 2);
            }
            return bitmap;
        }
    }
}
