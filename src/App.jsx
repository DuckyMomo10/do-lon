import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays, Package, Plus, Trash2, Download, Beer,
  Boxes, Calculator, TrendingUp, ChevronLeft, ChevronRight
} from "lucide-react";

const STORAGE_KEY = "quan-ly-do-lon-v1";
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const initialProducts = [
  "Heineken", "Heineken bạc", "Bia Hà Nội", "Trúc Bạch",
  "7Up", "Phúc bồn tử", "Pepsi"
].map((name, i) => ({ id: `p${i+1}`, name }));

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { products: initialProducts, records: {} };
}
const fmt = (n) => new Intl.NumberFormat("vi-VN").format(n || 0);
const monthOf = (date) => date.slice(0, 7);

export default function App() {
  const [db, setDb] = useState(loadData);
  const [selectedDate, setSelectedDate] = useState(today);
  const [newName, setNewName] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }, [db]);

  const dayRecords = db.records[selectedDate] || {};
  const totalCans = useMemo(() => Object.values(dayRecords).reduce(
    (sum, r) => sum + Number(r.loose || 0) + Number(r.box24 || 0) * 24 + Number(r.box28 || 0) * 28, 0
  ), [dayRecords]);

  const monthStats = useMemo(() => {
    const result = {};
    Object.entries(db.records).forEach(([date, rows]) => {
      if (monthOf(date) !== monthOf(selectedDate)) return;
      Object.values(rows).forEach((r) => {
        result.cans = (result.cans || 0) + Number(r.loose || 0) + Number(r.box24 || 0) * 24 + Number(r.box28 || 0) * 28;
        result.boxes = (result.boxes || 0) + Number(r.box24 || 0) + Number(r.box28 || 0);
      });
    });
    return result;
  }, [db.records, selectedDate]);

  function updateQty(productId, field, value) {
    const safe = value === "" ? "" : Math.max(0, Math.floor(Number(value) || 0));
    setDb((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [selectedDate]: {
          ...(prev.records[selectedDate] || {}),
          [productId]: {
            loose: 0, box24: 0, box28: 0,
            ...(prev.records[selectedDate]?.[productId] || {}),
            [field]: safe
          }
        }
      }
    }));
  }

  function addProduct(e) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    if (db.products.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      setNotice("Tên đồ uống này đã tồn tại.");
      return;
    }
    setDb((prev) => ({ ...prev, products: [...prev.products, { id: `p${Date.now()}`, name }] }));
    setNewName("");
    setNotice("Đã thêm đồ uống mới.");
  }

  function removeProduct(productId) {
    const product = db.products.find((p) => p.id === productId);
    if (!window.confirm(`Xóa "${product?.name}" khỏi danh sách? Dữ liệu đã nhập của mặt hàng này cũng sẽ bị xóa.`)) return;
    setDb((prev) => {
      const records = Object.fromEntries(Object.entries(prev.records).map(([date, rows]) => {
        const copy = { ...rows }; delete copy[productId]; return [date, copy];
      }));
      return { ...prev, products: prev.products.filter((p) => p.id !== productId), records };
    });
  }

  function exportCsv() {
    const rows = [["Ngày", "Đồ uống", "Lon lẻ", "Thùng 24 lon", "Thùng 28 lon", "Tổng lon"]];
    Object.entries(db.records).sort(([a], [b]) => a.localeCompare(b)).forEach(([date, records]) => {
      db.products.forEach((p) => {
        const r = records[p.id];
        if (!r) return;
        const total = Number(r.loose || 0) + Number(r.box24 || 0) * 24 + Number(r.box28 || 0) * 28;
        if (total) rows.push([date, p.name, r.loose || 0, r.box24 || 0, r.box28 || 0, total]);
      });
    });
    const csv = "\uFEFF" + rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = "bao-cao-do-lon.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  function shiftDate(amount) {
    const d = new Date(`${selectedDate}T12:00:00`);
    d.setDate(d.getDate() + amount);
    setSelectedDate(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`);
  }

  const dateLabel = new Date(`${selectedDate}T12:00:00`).toLocaleDateString("vi-VN", {
    weekday: "long", day: "2-digit", month: "2-digit", year: "numeric"
  });

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><Beer size={22} /></div>
          <div><div className="brand-name">Quản lý đồ lon</div><div className="brand-sub">THEO DÕI SỐ LƯỢNG HẰNG NGÀY</div></div>
        </div>
        <button className="btn btn-outline" onClick={exportCsv}><Download size={16}/> Xuất Excel/CSV</button>
      </header>

      <main className="main">
        <section className="intro">
          <div>
            <div className="eyebrow">BẢNG ĐIỀU KHIỂN</div>
            <h1>Quản lý số lượng đồ uống</h1>
            <p>Nhập lon lẻ và số thùng, hệ thống tự động quy đổi ra tổng số lon.</p>
          </div>
          <div className="date-picker">
            <button className="icon-btn" aria-label="Ngày trước" onClick={() => shiftDate(-1)}><ChevronLeft size={18}/></button>
            <CalendarDays size={18}/>
            <input aria-label="Chọn ngày" type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}/>
            <button className="icon-btn" aria-label="Ngày sau" onClick={() => shiftDate(1)}><ChevronRight size={18}/></button>
          </div>
        </section>

        <section className="stats">
          <div className="stat-card primary-stat">
            <div className="stat-icon"><Calculator size={20}/></div>
            <div><div className="stat-label">TỔNG SỐ LON TRONG NGÀY</div><div className="stat-value">{fmt(totalCans)} <small>lon</small></div><div className="stat-note">{dateLabel}</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon soft-blue"><Boxes size={20}/></div>
            <div><div className="stat-label">TỔNG SỐ THÙNG TRONG THÁNG</div><div className="stat-value">{fmt(monthStats.boxes || 0)} <small>thùng</small></div><div className="stat-note">Tháng {selectedDate.slice(5,7)}/{selectedDate.slice(0,4)}</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon soft-green"><TrendingUp size={20}/></div>
            <div><div className="stat-label">TỔNG SỐ LON TRONG THÁNG</div><div className="stat-value">{fmt(monthStats.cans || 0)} <small>lon</small></div><div className="stat-note">Tính tất cả mặt hàng</div></div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div><h2><Package size={19}/> Nhập số lượng theo ngày</h2><p>Ngày đang chọn: <strong>{dateLabel}</strong></p></div>
            <span className="autosave"><span/> Tự động lưu</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th className="product-col">TÊN ĐỒ UỐNG</th><th>LON LẺ</th><th>THÙNG 24 LON</th><th>THÙNG 28 LON</th><th className="total-col">TỔNG LON</th><th></th></tr></thead>
              <tbody>
                {db.products.map((p) => {
                  const r = dayRecords[p.id] || {};
                  const total = Number(r.loose || 0) + Number(r.box24 || 0) * 24 + Number(r.box28 || 0) * 28;
                  return <tr key={p.id}>
                    <td className="product-name"><span className="drink-dot"/>{p.name}</td>
                    <td><input className="qty-input" type="number" min="0" step="1" placeholder="0" value={r.loose ?? ""} onChange={(e) => updateQty(p.id, "loose", e.target.value)}/></td>
                    <td><input className="qty-input" type="number" min="0" step="1" placeholder="0" value={r.box24 ?? ""} onChange={(e) => updateQty(p.id, "box24", e.target.value)}/></td>
                    <td><input className="qty-input" type="number" min="0" step="1" placeholder="0" value={r.box28 ?? ""} onChange={(e) => updateQty(p.id, "box28", e.target.value)}/></td>
                    <td className="total-cell">{fmt(total)} <span>lon</span></td>
                    <td><button className="delete-btn" title="Xóa đồ uống" onClick={() => removeProduct(p.id)}><Trash2 size={15}/></button></td>
                  </tr>;
                })}
                {db.products.length === 0 && <tr><td colSpan="6" className="empty">Chưa có đồ uống. Hãy thêm mặt hàng bên dưới.</td></tr>}
              </tbody>
              <tfoot><tr><td colSpan="4">TỔNG CỘNG TRONG NGÀY</td><td className="grand-total">{fmt(totalCans)} lon</td><td></td></tr></tfoot>
            </table>
          </div>
          <form className="add-product" onSubmit={addProduct}>
            <div className="add-label"><Plus size={17}/> Thêm đồ uống</div>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Ví dụ: Coca-Cola, Tiger,..." aria-label="Tên đồ uống mới"/>
            <button className="btn btn-primary" type="submit"><Plus size={16}/> Thêm mặt hàng</button>
          </form>
          {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")}>Đóng</button></div>}
        </section>

        <div className="info-note"><span>💡</span><div><strong>Cách tính:</strong> Tổng lon = Lon lẻ + (Thùng 24 × 24) + (Thùng 28 × 28). Dữ liệu được lưu tự động trên trình duyệt của máy tính này.</div></div>
        <footer>Quản lý đồ lon <span>•</span> Dữ liệu lưu trên thiết bị hiện tại</footer>
      </main>
    </div>
  );
}