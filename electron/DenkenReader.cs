// Một luồng duy nhất gọi PDFium. Tiến trình kết thúc khi app đóng ống nhập.
// Lệnh ASCII gồm số trang, chiều rộng, phiên bản tệp, đường dẫn UTF-8 mã hoá Base64.
// Đáp án nhị phân little-endian: số trang (âm nếu lỗi), số byte, ảnh PNG.
using System;
using System.IO;
using System.Text;
using System.Runtime.InteropServices;
using System.Drawing;
using System.Drawing.Imaging;

static class DenkenReader {
    const string Dll = "pdfium.dll";
    [DllImport(Dll)] static extern void FPDF_InitLibrary();
    [DllImport(Dll)] static extern void FPDF_DestroyLibrary();
    [DllImport(Dll)] static extern IntPtr FPDF_LoadDocument(byte[] file, IntPtr password);
    [DllImport(Dll)] static extern int FPDF_GetPageCount(IntPtr doc);
    [DllImport(Dll)] static extern IntPtr FPDF_LoadPage(IntPtr doc, int index);
    [DllImport(Dll)] static extern float FPDF_GetPageWidthF(IntPtr page);
    [DllImport(Dll)] static extern float FPDF_GetPageHeightF(IntPtr page);
    [DllImport(Dll)] static extern IntPtr FPDFBitmap_CreateEx(int w, int h, int format, IntPtr pixels, int stride);
    [DllImport(Dll)] static extern int FPDFBitmap_FillRect(IntPtr bmp, int x, int y, int w, int h, uint color);
    [DllImport(Dll)] static extern void FPDF_RenderPageBitmap(IntPtr bmp, IntPtr page, int x, int y, int w, int h, int rotate, int flags);
    [DllImport(Dll)] static extern void FPDFBitmap_Destroy(IntPtr bmp);
    [DllImport(Dll)] static extern void FPDF_ClosePage(IntPtr page);
    [DllImport(Dll)] static extern void FPDF_CloseDocument(IntPtr doc);

    static byte[] Draw(IntPtr page, int w) {
        int h = checked((int)Math.Ceiling(w * (double)FPDF_GetPageHeightF(page) / FPDF_GetPageWidthF(page)));
        if (w < 320 || w > 2400 || h < 1 || h > 6400 || w * h > 10000000) throw new InvalidDataException();
        using (var bmp = new Bitmap(w, h, PixelFormat.Format32bppRgb)) {
            var data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppRgb);
            try {
                // FPDFBitmap_BGRx, mỗi điểm ảnh 4 byte. Không có lớp trong suốt trên giấy trắng.
                IntPtr target = FPDFBitmap_CreateEx(w, h, 3, data.Scan0, data.Stride);
                if (target == IntPtr.Zero) throw new InvalidDataException();
                try {
                    FPDFBitmap_FillRect(target, 0, 0, w, h, 0xffffffff);
                    FPDF_RenderPageBitmap(target, page, 0, 0, w, h, 0, 1);
                } finally { FPDFBitmap_Destroy(target); }
            } finally { bmp.UnlockBits(data); }
            using (var stream = new MemoryStream()) {
                bmp.Save(stream, ImageFormat.Png);
                return stream.ToArray();
            }
        }
    }

    static void Main() {
        FPDF_InitLibrary();
        IntPtr doc = IntPtr.Zero;
        string key = null;
        var output = new BinaryWriter(Console.OpenStandardOutput());
        try {
            string line;
            while ((line = Console.ReadLine()) != null) {
                int count = -1;
                byte[] image = null;
                try {
                    var fields = line.Split('\t');
                    int page = Int32.Parse(fields[0]), width = Int32.Parse(fields[1]);
                    string next = fields[2] + ":" + fields[3];
                    if (doc == IntPtr.Zero || key != next) {
                        if (doc != IntPtr.Zero) FPDF_CloseDocument(doc);
                        doc = IntPtr.Zero;
                        var file = Convert.FromBase64String(fields[3]);
                        Array.Resize(ref file, file.Length + 1);
                        doc = FPDF_LoadDocument(file, IntPtr.Zero);
                        key = next;
                    }
                    if (doc != IntPtr.Zero) {
                        count = FPDF_GetPageCount(doc);
                        if (page < 1 || page > count) count = -2;
                        else {
                            var p = FPDF_LoadPage(doc, page - 1);
                            if (p == IntPtr.Zero) throw new InvalidDataException();
                            try { image = Draw(p, width); }
                            finally { FPDF_ClosePage(p); }
                        }
                    }
                } catch (Exception) { count = -1; }
                output.Write(count);
                output.Write(image == null ? 0 : image.Length);
                if (image != null) output.Write(image);
                output.Flush();
            }
        } catch (IOException) { /* Cửa sổ chính đã đóng. */ }
        finally {
            if (doc != IntPtr.Zero) FPDF_CloseDocument(doc);
            FPDF_DestroyLibrary();
        }
    }
}
