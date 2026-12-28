/**
 * ============================================================================
 * KONFIGURASI PUSAT & HELPER BERSAMA — DASHBOARD SPS UNNES
 * Semua halaman (index.html, animo.html, persentase.html, dosen.html, dosen-ln.html, dst.) membaca file ini.
 * ============================================================================
 */
window.SPS_CONFIG = {
  // Cukup ubah 1 baris ini jika suatu saat URL Web App Apps Script berubah
  API_URL: "https://script.google.com/macros/s/AKfycbybwIiJUmPJyqVDgvTV2p0lypAm2sJBKnN8UHc1tSqwPSbqY877wVJGXx-WyEF_3BtJmw/exec",
  // DAFTAR MENU SIDEBAR (Tambahkan 1 baris di sini setiap membuat file HTML baru)
  MENUS: [
    {
      id: "ringkasan",
      label: "Ringkasan Utama",
      subtitle: "Ikhtisar KPI gabungan seluruh database SPS UNNES",
      file: "ringkasan.html",
      group: "Dashboard Publik",
      adminOnly: false
    },
    {
      id: "animo",
      label: "Animo Pendaftar",
      subtitle: "Tren pendaftar, lolos seleksi, dan registrasi per prodi",
      file: "animo.html",
      group: "Database Akademik",
      adminOnly: false
    },
    {
      id: "persentase",
      label: "Sebaran Provinsi",
      subtitle: "Persentase asal provinsi, status, biaya, dan angkatan mahasiswa",
      file: "persentase.html",
      group: "Database Akademik",
      adminOnly: false
    },
    {
      id: "lulusan",
      label: "Kinerja Lulusan",
      subtitle: "Jumlah lulusan, rerata IPK, lama studi, dan lama penyelesaian TA",
      file: "lulusan.html",
      group: "Database Akademik",
      adminOnly: false
    },
    {
      id: "dosen",
      label: "Dosen Pengampu MK",
      subtitle: "Komposisi jabatan fungsional, status, dan perbandingan tahunan dosen pengampu MK",
      file: "dosen.html",
      group: "Database Akademik",
      adminOnly: false
    },
    {
      id: "dosen-ln",
      label: "Dosen Luar Negeri",
      subtitle: "Riwayat pengajaran, negara asal, sebaran prodi, dan mata kuliah dosen luar negeri",
      file: "dosen-ln.html",
      group: "Database Akademik",
      adminOnly: false
    },
    {
      id: "admin",
      label: "Panel Admin",
      subtitle: "Rincian mahasiswa, lulusan, SK & beban dosen pembimbing",
      file: "admin.html",
      group: "Administrasi",
      adminOnly: true
    }
    // Contoh jika nanti menambah database baru:
    // { id: "publikasi", label: "Publikasi Ilmiah", subtitle: "Rekap jurnal & prosiding", file: "publikasi.html", group: "Database Akademik", adminOnly: false }
  ]
};

window.SPS = {
  TOKEN_KEY: "sps_admin_token",
  getToken() {
    return sessionStorage.getItem(this.TOKEN_KEY) || "";
  },
  setToken(token) {
    sessionStorage.setItem(this.TOKEN_KEY, token);
  },
  clearToken() {
    sessionStorage.removeItem(this.TOKEN_KEY);
  },
  isAdmin() {
    return !!this.getToken();
  },
  async fetchModul(modulName) {
    const url = `${window.SPS_CONFIG.API_URL}?modul=${encodeURIComponent(modulName)}`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.status !== "success") {
      throw new Error(json.message || "Respon server tidak valid.");
    }
    return json;
  },
  async postAPI(payload) {
    const res = await fetch(window.SPS_CONFIG.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    return await res.json();
  },
  notifyUnauthorized() {
    this.clearToken();
    if (window.parent && window.parent !== window && typeof window.parent.handleAdminUnauthorized === "function") {
      window.parent.handleAdminUnauthorized();
    } else {
      alert("Sesi admin sudah berakhir. Silakan login kembali.");
    }
  },
  escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },
  fmtNum(n) {
    return Number(n || 0).toLocaleString("id-ID");
  },
  fmtIpk(v) {
    const num = Number(v || 0);
    return num > 0 ? num.toFixed(2) : "-";
  },
  // Helper ekspor CSV (siap dibuka rapi di Microsoft Excel)
  exportCSV(filename, headers, rows) {
    const esc = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const lines = [headers.map(esc).join(";")];
    rows.forEach((r) => lines.push(r.map(esc).join(";")));
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }
};
