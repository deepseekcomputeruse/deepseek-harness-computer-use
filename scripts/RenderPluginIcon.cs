using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;

public static class RenderPluginIcon
{
    static GraphicsPath Rounded(float x, float y, float w, float h, float r)
    {
        GraphicsPath p = new GraphicsPath();
        p.AddArc(x, y, r * 2, r * 2, 180, 90); p.AddArc(x + w - r * 2, y, r * 2, r * 2, 270, 90);
        p.AddArc(x + w - r * 2, y + h - r * 2, r * 2, r * 2, 0, 90); p.AddArc(x, y + h - r * 2, r * 2, r * 2, 90, 90);
        p.CloseFigure(); return p;
    }
    public static int Main(string[] args)
    {
        int size = args.Length > 1 ? int.Parse(args[1]) : 512;
        if (size < 16 || size > 1024) throw new ArgumentOutOfRangeException("size");
        using (Bitmap bitmap = new Bitmap(size, size, PixelFormat.Format32bppArgb))
        using (Graphics g = Graphics.FromImage(bitmap))
        {
            g.Clear(Color.Transparent); g.ScaleTransform(size / 128f, size / 128f); g.SmoothingMode = SmoothingMode.AntiAlias;
            using (GraphicsPath p = Rounded(12, 18, 96, 70, 8))
            using (SolidBrush fill = new SolidBrush(Color.FromArgb(239, 246, 255)))
            using (Pen outline = new Pen(Color.FromArgb(18, 76, 155), 6)) { g.FillPath(fill, p); g.DrawPath(outline, p); }
            using (GraphicsPath p = Rounded(20, 26, 80, 48, 2))
            using (LinearGradientBrush fill = new LinearGradientBrush(new Rectangle(20, 26, 80, 48), Color.FromArgb(217, 239, 255), Color.FromArgb(151, 201, 255), LinearGradientMode.Vertical)) g.FillPath(fill, p);
            using (Pen stand = new Pen(Color.FromArgb(18, 76, 155), 6))
            { stand.StartCap = stand.EndCap = LineCap.Round; g.DrawLine(stand, 60, 90, 60, 106); g.DrawLine(stand, 40, 110, 80, 110); }
            PointF[] cursor = { new PointF(77,56), new PointF(80,106), new PointF(92,95), new PointF(103,116), new PointF(115,110), new PointF(104,90), new PointF(122,89) };
            using (GraphicsPath p = new GraphicsPath())
            using (Pen white = new Pen(Color.White, 7))
            using (Pen outline = new Pen(Color.FromArgb(17, 70, 144), 2.5f))
            using (SolidBrush fill = new SolidBrush(Color.FromArgb(23, 127, 235)))
            { p.AddPolygon(cursor); white.LineJoin = outline.LineJoin = LineJoin.Round; g.DrawPath(white, p); g.FillPath(fill, p); g.DrawPath(outline, p); }
            bitmap.Save(args[0], ImageFormat.Png);
        }
        Console.WriteLine("Rendered " + size + "px computer-and-cursor icon"); return 0;
    }
}
