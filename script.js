// Configure Chart.js Global Dark Neon Theme
Chart.defaults.color = "#cbd5e1";
Chart.defaults.borderColor = "rgba(255, 255, 255, 0.08)";
Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";

const defaultStudents = [
  { rollNo: "101", name: "Aarav Sharma", department: "CS", attendance: 92, marks: 88, totalFee: 50000, paidFee: 50000 },
  { rollNo: "102", name: "Priya Patel", department: "IT", attendance: 68, marks: 42, totalFee: 50000, paidFee: 30000 },
  { rollNo: "103", name: "Rohan Verma", department: "CS", attendance: 85, marks: 76, totalFee: 50000, paidFee: 50000 },
  { rollNo: "104", name: "Ananya Nair", department: "ECE", attendance: 95, marks: 94, totalFee: 50000, paidFee: 50000 },
  { rollNo: "105", name: "Karthik Rao", department: "MECH", attendance: 60, marks: 35, totalFee: 50000, paidFee: 20000 },
  { rollNo: "106", name: "Meera Iyer", department: "CS", attendance: 91, marks: 84, totalFee: 50000, paidFee: 40000 }
];

const defaultEvents = [
  { studentName: "Aarav Sharma", category: "Tech Events", eventName: "Smart India Hackathon", result: "1st Place 🥇" },
  { studentName: "Ananya Nair", category: "Challenges", eventName: "National CodeSprint", result: "1st Place 🥇" },
  { studentName: "Rohan Verma", category: "Sports", eventName: "Inter-Dept Football Cup", result: "2nd Place 🥈" },
  { studentName: "Meera Iyer", category: "Cultural", eventName: "Annual Tech-Fest Debate", result: "Finalist ⭐" },
  { studentName: "Priya Patel", category: "Tech Events", eventName: "UI/UX Design Jam", result: "3rd Place 🥉" }
];

let students = JSON.parse(localStorage.getItem("studentsData")) || defaultStudents;
let events = JSON.parse(localStorage.getItem("eventsData")) || defaultEvents;
let charts = {};

const tabTitles = {
  "dashboard": ["Executive Dashboard", "Interactive 3D overview of academics, attendance, fees & campus events"],
  "directory": ["Student Directory", "Click any student name to inspect their 3D Holographic Report Card"],
  "fees": ["Fees & Finance Studio", "Track tuition collection, pending balances & department revenue"],
  "events": ["Campus Events & Challenges", "Manage Tech Events, Sports, Coding Challenges & Cultural winners"],
  "add-student": ["Enroll or Import Data", "Add new student records manually or upload Excel (.xlsx) & CSV files"],
  "reports": ["Insights & Alerts", "Automated academic leaderboard and at-risk/fee defaulter alerts"]
};

function switchTab(tabId, btnElement) {
  document.querySelectorAll(".tab-section").forEach(sec => sec.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
  document.getElementById(`tab-${tabId}`).classList.add("active");
  btnElement.classList.add("active");
  document.getElementById("pageTitle").innerText = tabTitles[tabId][0];
  document.getElementById("pageSubtitle").innerText = tabTitles[tabId][1];
}

function getGrade(marks) {
  if (marks >= 90) return "A+";
  if (marks >= 75) return "A";
  if (marks >= 60) return "B";
  if (marks >= 40) return "C";
  return "F";
}

function destroyChart(id) {
  if (charts[id]) charts[id].destroy();
}

function updateDashboard() {
  localStorage.setItem("studentsData", JSON.stringify(students));
  localStorage.setItem("eventsData", JSON.stringify(events));

  renderKPIs();
  renderTable();
  renderFees();
  renderEvents();
  renderDashboardCharts();
  renderReports();
}

// 1. KPIs
function renderKPIs() {
  const total = students.length;
  document.getElementById("totalStudents").innerText = total;
  document.getElementById("dashEventCount").innerText = events.length;
  if (total === 0) return;

  const totalMarks = students.reduce((sum, s) => sum + Number(s.marks), 0);
  const totalFeeSum = students.reduce((sum, s) => sum + Number(s.totalFee || 50000), 0);
  const paidFeeSum = students.reduce((sum, s) => sum + Number(s.paidFee || 0), 0);
  const topStudent = [...students].sort((a, b) => b.marks - a.marks)[0];

  document.getElementById("classAvg").innerText = (totalMarks / total).toFixed(1) + "%";
  document.getElementById("dashFeeRate").innerText = Math.round((paidFeeSum / totalFeeSum) * 100) + "%";
  document.getElementById("topPerformerBadge").innerText = `🏆 Top Scorer: ${topStudent.name} (${topStudent.marks}%)`;
}

// 2. Directory Table + 3D Modal Trigger
function renderTable() {
  const tbody = document.getElementById("studentTableBody");
  const query = document.getElementById("searchInput").value.toLowerCase();
  const dept = document.getElementById("deptFilter").value;
  const status = document.getElementById("statusFilter").value;
  tbody.innerHTML = "";

  students.forEach((s, index) => {
    const matchesSearch = s.name.toLowerCase().includes(query) || String(s.rollNo).includes(query);
    const matchesDept = dept === "ALL" || s.department === dept;
    const isPass = s.marks >= 40;
    const isLowAtt = s.attendance < 75;
    const feeCleared = (s.paidFee || 0) >= (s.totalFee || 50000);

    let matchesStatus = true;
    if (status === "PASS") matchesStatus = isPass;
    if (status === "FAIL") matchesStatus = !isPass;
    if (status === "LOW_ATT") matchesStatus = isLowAtt;

    if (matchesSearch && matchesDept && matchesStatus) {
      tbody.innerHTML += `
        <tr>
          <td><strong>#${s.rollNo}</strong></td>
          <td><strong class="clickable-name" onclick="openStudentModal(${index})">${s.name}</strong></td>
          <td>${s.department}</td>
          <td>
            <div class="progress-bg">
              <div class="progress-fill ${isLowAtt ? 'low' : ''}" style="width: ${s.attendance}%"></div>
            </div>
            ${s.attendance}%
          </td>
          <td><strong>${s.marks}</strong>/100</td>
          <td><span class="badge ${isPass ? 'pass' : 'fail'}">${getGrade(s.marks)}</span></td>
          <td><span class="badge ${feeCleared ? 'pass' : 'warn'}">${feeCleared ? 'Paid' : 'Pending'}</span></td>
          <td>
            <button class="action-btn edit-btn" onclick="editStudent(${index})">✏️ Edit</button>
            <button class="action-btn del-btn" onclick="deleteStudent(${index})">🗑️</button>
          </td>
        </tr>
      `;
    }
  });
}

function openStudentModal(index) {
  const s = students[index];
  const initials = s.name.split(" ").map(n => n[0]).join("").toUpperCase();
  const studentEvents = events.filter(e => e.studentName === s.name);
  const due = Math.max(0, (s.totalFee || 50000) - (s.paidFee || 0));

  document.getElementById("modalAvatar").innerText = initials;
  document.getElementById("modalDept").innerText = `${s.department} DEPARTMENT`;
  document.getElementById("modalName").innerText = s.name;
  document.getElementById("modalRoll").innerText = `Roll Number: #${s.rollNo}`;
  document.getElementById("modalMarks").innerText = `${s.marks}%`;
  document.getElementById("modalAtt").innerText = `${s.attendance}%`;
  document.getElementById("modalGrade").innerText = getGrade(s.marks);
  document.getElementById("modalFeeStatus").innerText = due === 0
    ? `💰 Fee Status: Fully Paid (₹${(s.paidFee||50000).toLocaleString()})`
    : `⏳ Fee Status: Pending Due of ₹${due.toLocaleString()}`;
  document.getElementById("modalEventsList").innerText = studentEvents.length
    ? `🏅 Achievements: ${studentEvents.map(e => `${e.eventName} (${e.result})`).join(", ")}`
    : `🏅 Achievements: No events logged yet`;

  document.getElementById("studentModal").style.display = "flex";
}

function closeModal(e) {
  if (e.target.id === "studentModal") document.getElementById("studentModal").style.display = "none";
}

// 3. Fees Tab
function renderFees() {
  let collected = 0, pending = 0, paidStudents = 0;
  const tbody = document.getElementById("feeTableBody");
  tbody.innerHTML = "";

  students.forEach((s, index) => {
    const tot = Number(s.totalFee || 50000);
    const paid = Number(s.paidFee || 0);
    const due = Math.max(0, tot - paid);
    collected += paid;
    pending += due;
    if (due === 0) paidStudents++;

    tbody.innerHTML += `
      <tr>
        <td><strong>#${s.rollNo}</strong></td>
        <td>${s.name}</td>
        <td>${s.department}</td>
        <td>₹${tot.toLocaleString()}</td>
        <td style="color:#34d399; font-weight:600;">₹${paid.toLocaleString()}</td>
        <td style="color:${due > 0 ? '#f87171' : '#94a3b8'}; font-weight:600;">₹${due.toLocaleString()}</td>
        <td><span class="badge ${due === 0 ? 'pass' : 'warn'}">${due === 0 ? '✅ Cleared' : '⏳ Due'}</span></td>
        <td>${due > 0 ? `<button class="btn-sm-pay" onclick="clearStudentFee(${index})">Mark Paid</button>` : '—'}</td>
      </tr>
    `;
  });

  document.getElementById("totalCollected").innerText = "₹" + collected.toLocaleString();
  document.getElementById("totalPending").innerText = "₹" + pending.toLocaleString();
  document.getElementById("paidCount").innerText = `${paidStudents} / ${students.length}`;

  const depts = ["CS", "IT", "ECE", "MECH"];
  const paidByDept = depts.map(d => students.filter(s => s.department === d).reduce((sum, s) => sum + Number(s.paidFee || 0), 0));
  const dueByDept = depts.map(d => students.filter(s => s.department === d).reduce((sum, s) => sum + Math.max(0, (s.totalFee || 50000) - (s.paidFee || 0)), 0));

  destroyChart("feeChart");
  charts["feeChart"] = new Chart(document.getElementById("feeChart"), {
    type: "bar",
    data: {
      labels: depts,
      datasets: [
        { label: "Collected (₹)", data: paidByDept, backgroundColor: "#10b981", borderRadius: 6 },
        { label: "Pending Due (₹)", data: dueByDept, backgroundColor: "#f43f5e", borderRadius: 6 }
      ]
    },
    options: { scales: { x: { stacked: true }, y: { stacked: true } } }
  });

  destroyChart("feePieChart");
  charts["feePieChart"] = new Chart(document.getElementById("feePieChart"), {
    type: "pie",
    data: {
      labels: ["Collected Amount", "Pending Balance"],
      datasets: [{ data: [collected, pending], backgroundColor: ["#10b981", "#f43f5e"], borderWidth: 0 }]
    }
  });
}

function clearStudentFee(index) {
  students[index].paidFee = students[index].totalFee || 50000;
  updateDashboard();
}

// 4. Events Tab
function renderEvents() {
  const select = document.getElementById("eventStudentSelect");
  select.innerHTML = students.map(s => `<option value="${s.name}">${s.name} (#${s.rollNo})</option>`).join("");

  const tbody = document.getElementById("eventTableBody");
  tbody.innerHTML = events.map((ev, i) => `
    <tr>
      <td><strong>${ev.studentName}</strong></td>
      <td><span class="badge info">${ev.category}</span></td>
      <td>${ev.eventName}</td>
      <td><strong>${ev.result}</strong></td>
      <td><button class="action-btn del-btn" onclick="deleteEvent(${i})">🗑️</button></td>
    </tr>
  `).join("");

  const categories = ["Tech Events", "Sports", "Challenges", "Cultural"];
  const counts = categories.map(cat => events.filter(e => e.category === cat).length);

  destroyChart("eventPolarChart");
  charts["eventPolarChart"] = new Chart(document.getElementById("eventPolarChart"), {
    type: "polarArea",
    data: {
      labels: categories,
      datasets: [{
        data: counts,
        backgroundColor: ["rgba(6,182,212,0.75)", "rgba(16,185,129,0.75)", "rgba(245,158,11,0.75)", "rgba(236,72,153,0.75)"],
        borderWidth: 1
      }]
    }
  });
}

document.getElementById("eventForm").addEventListener("submit", function(e) {
  e.preventDefault();
  events.push({
    studentName: document.getElementById("eventStudentSelect").value,
    category: document.getElementById("eventCategory").value,
    eventName: document.getElementById("eventName").value,
    result: document.getElementById("eventResult").value
  });
  this.reset();
  updateDashboard();
});

function deleteEvent(index) {
  events.splice(index, 1);
  updateDashboard();
}

// 5. Vibrant Neon Dashboard Charts
function renderDashboardCharts() {
  const sorted = [...students].sort((a, b) => b.marks - a.marks);

  destroyChart("marksChart");
  charts["marksChart"] = new Chart(document.getElementById("marksChart"), {
    type: "bar",
    data: {
      labels: sorted.map(s => s.name),
      datasets: [{
        label: "Marks",
        data: sorted.map(s => s.marks),
        backgroundColor: ["#06b6d4", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#6366f1"],
        borderRadius: 8
      }]
    },
    options: { indexAxis: "y", scales: { x: { beginAtZero: true, max: 100 } } }
  });

  const depts = ["CS", "IT", "ECE", "MECH"];
  const avgMarks = depts.map(d => {
    const list = students.filter(s => s.department === d);
    return list.length ? Math.round(list.reduce((a, b) => a + b.marks, 0) / list.length) : 0;
  });
  const avgAtt = depts.map(d => {
    const list = students.filter(s => s.department === d);
    return list.length ? Math.round(list.reduce((a, b) => a + b.attendance, 0) / list.length) : 0;
  });

  destroyChart("radarChart");
  charts["radarChart"] = new Chart(document.getElementById("radarChart"), {
    type: "radar",
    data: {
      labels: depts,
      datasets: [
        { label: "Avg Marks %", data: avgMarks, borderColor: "#22d3ee", backgroundColor: "rgba(34,211,238,0.22)", pointBackgroundColor: "#22d3ee" },
        { label: "Avg Attendance %", data: avgAtt, borderColor: "#f472b6", backgroundColor: "rgba(244,114,182,0.22)", pointBackgroundColor: "#f472b6" }
      ]
    },
    options: { scales: { r: { beginAtZero: true, max: 100, grid: { color: "rgba(255,255,255,0.1)" }, angleLines: { color: "rgba(255,255,255,0.1)" } } } }
  });

  const gradeCounts = { "A+": 0, "A": 0, "B": 0, "C": 0, "F": 0 };
  students.forEach(s => gradeCounts[getGrade(s.marks)]++);
  destroyChart("gradeChart");
  charts["gradeChart"] = new Chart(document.getElementById("gradeChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(gradeCounts),
      datasets: [{ data: Object.values(gradeCounts), backgroundColor: ["#10b981", "#06b6d4", "#f59e0b", "#8b5cf6", "#f43f5e"], borderWidth: 0 }]
    }
  });

  destroyChart("scatterChart");
  charts["scatterChart"] = new Chart(document.getElementById("scatterChart"), {
    type: "scatter",
    data: {
      datasets: [{
        label: "Attendance vs Marks",
        data: students.map(s => ({ x: s.attendance, y: s.marks })),
        backgroundColor: "#22d3ee",
        borderColor: "#ec4899",
        pointRadius: 8
      }]
    },
    options: { scales: { x: { min: 0, max: 100 }, y: { min: 0, max: 100 } } }
  });
}

// 6. Reports
function renderReports() {
  const medals = ["🥇", "🥈", "🥉"];
  const top3 = [...students].sort((a, b) => b.marks - a.marks).slice(0, 3);
  document.getElementById("leaderboardList").innerHTML = top3.map((s, i) => `
    <div class="insight-item">
      <span><strong>${medals[i]} ${s.name}</strong> (${s.department})</span>
      <span class="badge pass">${s.marks}% — Grade ${getGrade(s.marks)}</span>
    </div>
  `).join("");

  const flagged = students.filter(s => s.marks < 40 || s.attendance < 75 || (s.paidFee || 0) < (s.totalFee || 50000));
  document.getElementById("atRiskList").innerHTML = flagged.length ? flagged.map(s => `
    <div class="insight-item">
      <span><strong>⚠️ ${s.name}</strong> (#${s.rollNo})</span>
      <span class="badge fail">Marks: ${s.marks}% | Att: ${s.attendance}% | Due: ₹${Math.max(0, (s.totalFee||50000)-(s.paidFee||0)).toLocaleString()}</span>
    </div>
  `).join("") : `<p class="muted">🎉 All students are in good standing!</p>`;
}

// 7. Manual Add, Edit, Delete & Export
document.getElementById("studentForm").addEventListener("submit", function(e) {
  e.preventDefault();
  students.push({
    rollNo: document.getElementById("rollNo").value,
    name: document.getElementById("studentName").value,
    department: document.getElementById("department").value,
    attendance: Number(document.getElementById("attendance").value),
    marks: Number(document.getElementById("marks").value),
    totalFee: Number(document.getElementById("totalFee").value),
    paidFee: Number(document.getElementById("paidFee").value)
  });
  this.reset();
  updateDashboard();
  alert("✅ Student enrolled successfully!");
});

function editStudent(index) {
  const s = students[index];
  const newMarks = prompt(`Update Marks for ${s.name} (0-100):`, s.marks);
  const newAtt = prompt(`Update Attendance % for ${s.name} (0-100):`, s.attendance);
  if (newMarks !== null && newAtt !== null) {
    students[index].marks = Number(newMarks);
    students[index].attendance = Number(newAtt);
    updateDashboard();
  }
}

function deleteStudent(index) {
  if (confirm("Delete this student record?")) {
    students.splice(index, 1);
    updateDashboard();
  }
}

function clearAllData() {
  if (confirm("Reset back to default sample data?")) {
    localStorage.removeItem("studentsData");
    localStorage.removeItem("eventsData");
    students = [...defaultStudents];
    events = [...defaultEvents];
    updateDashboard();
  }
}

function exportCSV() {
  const csv = Papa.unparse(students);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "edupulse_3d_export.csv";
  link.click();
}

// 8. Universal Excel (.xlsx, .xls) & CSV Importer
document.getElementById("fileUpload").addEventListener("change", function(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(event) {
    const data = new Uint8Array(event.target.result);
    const workbook = XLSX.read(data, { type: "array" });

    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet);

    let addedCount = 0;

    rows.forEach(row => {
      const name = row.Name || row.name || row["Student Name"];
      const marks = row.Marks ?? row.marks;

      if (name && marks !== undefined) {
        students.push({
          rollNo: String(row.RollNo || row.rollNo || row["Roll No"] || "N/A"),
          name: String(name),
          department: String(row.Department || row.department || row.Dept || "CS").toUpperCase(),
          attendance: Number(row.Attendance ?? row.attendance ?? 0),
          marks: Number(marks),
          totalFee: Number(row.TotalFee ?? row.totalFee ?? 50000),
          paidFee: Number(row.PaidFee ?? row.paidFee ?? 0)
        });
        addedCount++;
      }
    });

    if (addedCount > 0) {
      updateDashboard();
      alert(`✅ Successfully imported ${addedCount} student records from "${file.name}"!`);
    } else {
      alert("⚠️ No valid student rows found. Make sure your file has 'Name' and 'Marks' columns.");
    }

    e.target.value = "";
  };

  reader.readAsArrayBuffer(file);
});

// 9. Download Sample Excel Template (.xlsx)
function downloadSampleExcel() {
  const sampleRows = [
    { RollNo: "107", Name: "Vikramaditya Rao", Department: "CS", Attendance: 94, Marks: 91, TotalFee: 50000, PaidFee: 50000 },
    { RollNo: "108", Name: "Divya Krishnan", Department: "IT", Attendance: 88, Marks: 82, TotalFee: 50000, PaidFee: 35000 },
    { RollNo: "109", Name: "Siddharth Menon", Department: "ECE", Attendance: 72, Marks: 58, TotalFee: 50000, PaidFee: 25000 },
    { RollNo: "110", Name: "Neha Kulkarni", Department: "MECH", Attendance: 96, Marks: 95, TotalFee: 50000, PaidFee: 50000 }
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
  XLSX.writeFile(workbook, "Sample_Students_Import.xlsx");
}

updateDashboard();