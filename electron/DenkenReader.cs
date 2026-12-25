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

    [DllImport(Dll)] static extern IntPtr FPDFText_LoadPage(IntPtr page);
    [DllImport(Dll)] static extern void FPDFText_ClosePage(IntPtr text);
    [DllImport(Dll)] static extern int FPDFText_CountChars(IntPtr text);
    [DllImport(Dll)] static extern uint FPDFText_GetUnicode(IntPtr text, int index);
    [DllImport(Dll)] static extern int FPDFText_GetCharBox(IntPtr text, int index, out double left, out double right, out double bottom, out double top);
    [DllImport(Dll)] static extern int FPDF_PageToDevice(IntPtr page, int x, int y, int w, int h, int rotate, double px, double py, out int dx, out int dy);

    // Chữ của trang: mỗi ký tự gồm mã, trái, trên, phải, dưới. Toạ độ là phần triệu của khổ trang.
    static byte[] Chars(IntPtr page) {
        var text = FPDFText_LoadPage(page);
        if (text == IntPtr.Zero) return new byte[4];
        try {
            int n = Math.Max(0, Math.Min(FPDFText_CountChars(text), 60000));
            var data = new int[n * 5];
            for (int i = 0; i < n; i++) {
                double l, r, b, t;
                data[i * 5] = (int)FPDFText_GetUnicode(text, i);
                if (FPDFText_GetCharBox(text, i, out l, out r, out b, out t) == 0) continue;
                int x0, y0, x1, y1;
                FPDF_PageToDevice(page, 0, 0, 1000000, 1000000, 0, l, t, out x0, out y0);
                FPDF_PageToDevice(page, 0, 0, 1000000, 1000000, 0, r, b, out x1, out y1);
                data[i * 5 + 1] = Math.Min(x0, x1); data[i * 5 + 2] = Math.Min(y0, y1);
                data[i * 5 + 3] = Math.Max(x0, x1); data[i * 5 + 4] = Math.Max(y0, y1);
            }
            var bytes = new byte[4 + data.Length * 4];
            Buffer.BlockCopy(BitConverter.GetBytes(n), 0, bytes, 0, 4);
            Buffer.BlockCopy(data, 0, bytes, 4, data.Length * 4);
            return bytes;
        } finally { FPDFText_ClosePage(text); }
    }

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

    // Ảnh thô cho trình đọc song ngữ: rộng, cao, khổ trang (điểm), rồi RGBA. Không nén nên hiện nhanh hơn.
    static byte[] Raw(IntPtr page, int w) {
        float pw = FPDF_GetPageWidthF(page), ph = FPDF_GetPageHeightF(page);
        int h = checked((int)Math.Round(w * (double)ph / pw));
        if (w < 200 || w > 2400 || h < 1 || h > 6400 || w * h > 10000000) throw new InvalidDataException();
        var data = new byte[16 + w * h * 4];
        Buffer.BlockCopy(BitConverter.GetBytes(w), 0, data, 0, 4);
        Buffer.BlockCopy(BitConverter.GetBytes(h), 0, data, 4, 4);
        Buffer.BlockCopy(BitConverter.GetBytes(pw), 0, data, 8, 4);
        Buffer.BlockCopy(BitConverter.GetBytes(ph), 0, data, 12, 4);
        var pin = GCHandle.Alloc(data, GCHandleType.Pinned);
        try {
            // FPDFBitmap_BGRA với cờ đảo thứ tự byte cho ra RGBA mà canvas dùng thẳng được.
            IntPtr target = FPDFBitmap_CreateEx(w, h, 4, new IntPtr(pin.AddrOfPinnedObject().ToInt64() + 16), w * 4);
            if (target == IntPtr.Zero) throw new InvalidDataException();
            try {
                FPDFBitmap_FillRect(target, 0, 0, w, h, 0xffffffff);
                FPDF_RenderPageBitmap(target, page, 0, 0, w, h, 0, 1 | 0x10);
            } finally { FPDFBitmap_Destroy(target); }
        } finally { pin.Free(); }
        return data;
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
                            try { image = fields.Length <= 4 ? Draw(p, width) : fields[4] == "chu" ? Chars(p) : Raw(p, width); }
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
