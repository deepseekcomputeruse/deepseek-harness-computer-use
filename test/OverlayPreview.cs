using System;
using System.Drawing;
using System.Drawing.Imaging;

public static class OverlayPreview
{
    public static int Main(string[] args)
    {
        const int w = 1920, h = 1200;
        int depth = OverlayVisuals.BorderDepth, radius = OverlayVisuals.CornerRadius, size = depth + radius;
        const double phase = 0.75;
        using (Bitmap edge = OverlayVisuals.Edge(20, depth, true, false, phase))
        using (Bitmap corner = OverlayVisuals.Corner(size, radius, 0, phase))
        {
            if (!(edge.GetPixel(0, 0).A > edge.GetPixel(0, 24).A && edge.GetPixel(0, 24).A > edge.GetPixel(0, 60).A))
                throw new Exception("Inward gradient must fade monotonically");
            if (!(edge.GetPixel(0, 0).B < edge.GetPixel(0, 24).B)) throw new Exception("The inward blue must become lighter");
            for (int y = 0; y < depth; y++) if (edge.GetPixel(0, y).ToArgb() != corner.GetPixel(size - 1, y).ToArgb())
                throw new Exception("Gradient corner/edge seam at " + y);
            for (int q = 0; q < 4; q++) using (Bitmap square = OverlayVisuals.Corner(size, radius, q, phase))
            {
                int x = q == 1 || q == 2 ? size - 1 : 0, y = q == 2 || q == 3 ? size - 1 : 0;
                if (square.GetPixel(x, y).ToArgb() != OverlayVisuals.BorderColor(0, phase).ToArgb())
                    throw new Exception("Screen corner has a transparent gap");
            }
        }
        using (Bitmap canvas = new Bitmap(w, h, PixelFormat.Format32bppArgb))
        using (Graphics g = Graphics.FromImage(canvas))
        {
            g.Clear(Color.FromArgb(248, 250, 253));
            using (Font title = new Font("Segoe UI", 30, FontStyle.Regular, GraphicsUnit.Pixel))
            using (SolidBrush ink = new SolidBrush(Color.FromArgb(61, 76, 98)))
            {
                g.DrawString("Desktop overlay rendering preview", title, ink, 680, 530);
                g.DrawString("Dark blue edge fading inward to transparent", title, ink, 640, 580);
            }
            using (Bitmap edge = OverlayVisuals.Edge(w - size * 2, depth, true, false, phase)) g.DrawImageUnscaled(edge, size, 0);
            using (Bitmap edge = OverlayVisuals.Edge(w - size * 2, depth, true, true, phase)) g.DrawImageUnscaled(edge, size, h - depth);
            using (Bitmap edge = OverlayVisuals.Edge(depth, h - size * 2, false, false, phase)) g.DrawImageUnscaled(edge, 0, size);
            using (Bitmap edge = OverlayVisuals.Edge(depth, h - size * 2, false, true, phase)) g.DrawImageUnscaled(edge, w - depth, size);
            for (int q = 0; q < 4; q++) using (Bitmap corner = OverlayVisuals.Corner(size, radius, q, phase))
                g.DrawImageUnscaled(corner, q == 1 || q == 2 ? w - size : 0, q == 2 || q == 3 ? h - size : 0);
            using (Bitmap chip = OverlayVisuals.Chip(phase, "DeepSeek is using your computer", "Esc to stop"))
            {
                if (chip.Height != 72 || chip.Width < 550) throw new Exception("Activity chip was not enlarged");
                g.DrawImageUnscaled(chip, (w - chip.Width) / 2, 18);
                Console.WriteLine("Activity chip: " + chip.Width + "x" + chip.Height + "px; border fade: " + depth + "px");
            }
            canvas.Save(args[0], ImageFormat.Png);
        }
        Console.WriteLine("PASS: inward gradient, seamless square corners without cutouts, enlarged chip");
        return 0;
    }
}
