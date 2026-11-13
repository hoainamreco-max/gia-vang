export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div style={{ fontWeight: 700, color: "var(--text)", marginBottom: 6 }}>
          ◆ Vàng &amp; Tài sản
        </div>
        <p style={{ margin: 0, maxWidth: 640 }}>
          Giá vàng SJC/nhẫn do chủ trang cập nhật; giá thế giới (XAU/USD) và tỷ
          giá USD/VND lấy tự động từ nguồn công khai. Dữ liệu chỉ để tham khảo,
          không phải lời khuyên đầu tư.
        </p>
      </div>
    </footer>
  );
}
