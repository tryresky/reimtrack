import { Routes, Route, Link, useNavigate, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./app.css";
import { ToastProvider, useToast } from "./Toast";
import * as XLSX from "xlsx";

const API_BASE_URL = "http://localhost:8000/api/reimbursements";

function Ajukan({ user }) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    employee_name: user?.name || "",
    date: "",
    description: "",
    amount: "",
  });
  const [files, setFiles] = useState([]);
  const MAX_SIZE = 5 * 1024 * 1024;

  const handleInputChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  function handleFileChange(e) {
    const selectedFiles = Array.from(e.target.files);
    const newFiles = selectedFiles
      .map((file) => {
        if (file.size > MAX_SIZE) {
          showToast(`File ${file.name} lebih dari 5MB`, "error");
          return null;
        }
        const isImage = file.type.startsWith("image/");
        return {
          file,
          previewUrl: isImage ? URL.createObjectURL(file) : null,
          isImage,
        };
      })
      .filter((item) => item !== null); // PERBAIKAN: Memastikan tidak ada nilai null di array

    setFiles((prev) => [...prev, ...newFiles]);
    e.target.value = null;
  }

  const removeFile = (index) => {
    setFiles((prev) => {
      const updated = [...prev];
      if (updated[index]?.previewUrl)
        URL.revokeObjectURL(updated[index].previewUrl);
      updated.splice(index, 1);
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));
    files.forEach((item) => data.append("attachments[]", item.file));

    try {
      const res = await fetch(API_BASE_URL, { method: "POST", body: data });
      if (res.ok) {
        showToast(`Pengajuan Berhasil!`, "success");
        setFormData({
          employee_name: "",
          date: "",
          description: "",
          amount: "",
        });
        setFiles([]);
      } else {
        showToast("Gagal mengirim data ke server", "error");
      }
    } catch (err) {
      showToast("Koneksi server terputus", "error");
    }
  };

  return (
    <section className="card">
      <h2>Form Pengajuan</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nama Karyawan</label>
          <input
            name="employee_name"
            value={formData.employee_name}
            onChange={handleInputChange}
            disabled
            required
          />
        </div>
        <div className="form-group">
          <label>Tanggal</label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Deskripsi</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Jumlah (Rp)</label>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Upload Struk</label>
          <input
            type="file"
            multiple
            accept="image/*,.pdf"
            onChange={handleFileChange}
          />
        </div>

        {files.length > 0 && (
          <div className="preview-grid">
            {files.map((item, index) => (
              <div key={index} className="preview-item">
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeFile(index)}
                >
                  ×
                </button>
                {item?.isImage ? (
                  <img
                    src={item.previewUrl}
                    className="img-thumb"
                    alt="preview"
                  />
                ) : (
                  <div className="file-icon">
                    📄 {item?.file?.name?.substring(0, 5)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        <button type="submit" className="btn-primary">
          Kirim Pengajuan
        </button>
      </form>
    </section>
  );
}

function Approval() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  // State untuk menyimpan item yang sedang dilihat detailnya
  const [selectedItem, setSelectedItem] = useState(null);

  const loadData = async () => {
    try {
      const r = await fetch(API_BASE_URL);
      const d = await r.json();
      if (Array.isArray(d)) {
        setItems(d.filter((i) => i.status === "pending"));
      } else {
        setItems([]);
      }
    } catch (err) {
      showToast("Gagal memuat data", "error");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const update = async (id, status) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        showToast(
          status === "approved" ? "Pengajuan disetujui!" : "Pengajuan ditolak!",
          "success"
        );
        setSelectedItem(null); // Tutup modal jika sedang terbuka
        loadData();
      }
    } catch (error) {
      showToast("Gagal update status", "error");
    }
  };

  return (
    <section className="card">
      <h2>Approval Manager</h2>
      <div className="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Deskripsi</th>
              <th>Jumlah</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{i.employee_name}</td>
                <td>{i.description}</td>
                <td>Rp {Number(i.amount || 0).toLocaleString()}</td>
                <td>
                  <button
                    onClick={() => setSelectedItem(i)} // Buka modal detail
                    className="btn-detail"
                    style={{
                      marginRight: "8px",
                      background: "#6366f1",
                      color: "white",
                    }}
                  >
                    Detail
                  </button>
                  <button
                    onClick={() => update(i.id, "approved")}
                    className="btn-approve"
                  >
                    Setuju
                  </button>
                  <button
                    onClick={() => update(i.id, "rejected")}
                    className="btn-reject"
                    style={{ marginLeft: "8px" }}
                  >
                    Tolak
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL DIALOG DETAIL */}
      {selectedItem && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Detail Pengajuan</h3>
              <button
                className="close-modal"
                onClick={() => setSelectedItem(null)}
              >
                &times;
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-info">
                <p>
                  <strong>Nama Karyawan:</strong> {selectedItem.employee_name}
                </p>
                <p>
                  <strong>Tanggal:</strong> {selectedItem.date}
                </p>
                <p>
                  <strong>Deskripsi:</strong> {selectedItem.description}
                </p>
                <p>
                  <strong>Total Biaya:</strong> Rp{" "}
                  {Number(selectedItem.amount).toLocaleString()}
                </p>
              </div>

              <div className="detail-attachments">
                <p>
                  <strong>Lampiran / Struk:</strong>
                </p>
                <div className="attachment-list">
                  {selectedItem.attachments &&
                  JSON.parse(selectedItem.attachments).length > 0 ? (
                    JSON.parse(selectedItem.attachments).map((url, idx) => (
                      <div key={idx} className="attachment-preview-item">
                        {/* Cek apakah file adalah gambar berdasarkan ekstensi sederhana */}
                        {url.match(/\.(jpeg|jpg|gif|png)$/) ? (
                          <img
                            src={url}
                            alt={`Lampiran ${idx}`}
                            onClick={() => window.open(url, "_blank")}
                          />
                        ) : (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="file-link"
                          >
                            📄 Lihat Dokumen
                          </a>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="no-data">Tidak ada lampiran.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => update(selectedItem.id, "approved")}
                className="btn-approve"
              >
                Setujui
              </button>
              <button
                onClick={() => update(selectedItem.id, "rejected")}
                className="btn-reject"
              >
                Tolak
              </button>
              <button
                onClick={() => setSelectedItem(null)}
                className="btn-secondary"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Laporan() {
  const { showToast } = useToast(); // Gunakan toast untuk feedback
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch(API_BASE_URL)
      .then((r) => r.json())
      .then((d) => setData(Array.isArray(d) ? d : []))
      .catch(() => showToast("Gagal memuat data laporan", "error"));
  }, []);

  const exportToExcel = () => {
    if (data.length === 0) {
      showToast("Tidak ada data untuk diekspor", "error");
      return;
    }

    try {
      // 1. Siapkan data yang akan diekspor (mapping agar header rapi)
      const exportData = data.map((item) => ({
        "Nama Karyawan": item.employee_name,
        Tanggal: item.date,
        Deskripsi: item.description,
        "Jumlah (Rp)": Number(item.amount),
        Status: item.status.toUpperCase(),
      }));

      // 2. Buat worksheet dan workbook
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Laporan Reimbursement");

      // 3. Generate file dan unduh
      XLSX.writeFile(
        wb,
        `Laporan_Reimbursement_${new Date().toLocaleDateString()}.xlsx`
      );

      showToast("Laporan Excel berhasil diunduh!", "success");
    } catch (error) {
      showToast("Gagal mengekspor data", "error");
    }
  };

  return (
    <section className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "15px",
        }}
      >
        <h2>Riwayat Seluruh Pengajuan</h2>
        <button
          onClick={exportToExcel}
          className="btn-primary"
          style={{ background: "#10b981", padding: "8px 16px" }}
        >
          Export Excel
        </button>
      </div>

      <div className="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Tanggal</th>
              <th>Jumlah</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((i) => (
              <tr key={i.id}>
                <td>{i.employee_name}</td>
                <td>{i.date}</td>
                <td>Rp {Number(i.amount || 0).toLocaleString()}</td>
                <td>
                  <span className={`badge ${i.status}`}>{i.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { showToast } = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:8000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("user", JSON.stringify(data.user));
        onLogin(data.user);
        showToast("Selamat datang, " + data.user.name, "success");
      } else {
        showToast("Email atau password salah", "error");
      }
    } catch (err) {
      showToast("Gagal terhubung ke server", "error");
    }
  };

  return (
    <div className="login-container">
      <form className="card login-card" onSubmit={handleLogin}>
        <h2>Login ReimTrack</h2>
        <div className="form-group">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-primary" style={{ width: "100%" }}>
          Masuk
        </button>
      </form>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  if (!user) {
    return (
      <ToastProvider>
        <Routes>
          <Route
            path="/login"
            element={<Login onLogin={(u) => setUser(u)} />}
          />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <div className="container">
        <header id="header">
          <h1>ReimTrack</h1>
          <nav>
            <ul>
              {/* Hak Akses Menu */}
              {user.role === "Employee" && (
                <li>
                  <Link to="/ajukan">Ajukan</Link>
                </li>
              )}
              {user.role === "Manager" && (
                <li>
                  <Link to="/approval">Approval</Link>
                </li>
              )}
              {user.role === "Finance" && (
                <li>
                  <Link to="/laporan">Laporan</Link>
                </li>
              )}
              <li>
                <button onClick={logout} className="btn-logout">
                  Logout
                </button>
              </li>
            </ul>
          </nav>
        </header>

        <main>
          <Routes>
            {/* Proteksi Halaman */}
            <Route
              path="/ajukan"
              element={
                user?.role === "Employee" ? (
                  <Ajukan user={user} />
                ) : (
                  <Navigate to="/" />
                )
              }
            />
            <Route
              path="/approval"
              element={
                user.role === "Manager" ? <Approval /> : <Navigate to="/" />
              }
            />
            <Route
              path="/laporan"
              element={
                user.role === "Finance" ? <Laporan /> : <Navigate to="/" />
              }
            />
            <Route
              path="/"
              element={
                <Navigate
                  to={
                    user.role === "Employee"
                      ? "/ajukan"
                      : user.role === "Manager"
                      ? "/approval"
                      : "/laporan"
                  }
                />
              }
            />
          </Routes>
        </main>
      </div>
    </ToastProvider>
  );
}

export default App;
