import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  BookOpen,
  Users,
  Plus,
  Trash2,
  Edit2,
  LogOut,
  User,
  Download
} from "lucide-react";

const TimetableGenerator = () => {
  const [currentPage, setCurrentPage] = useState("intro");
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [timetable, setTimetable] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const savedUser = sessionStorage.getItem("currentUser");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setCurrentPage("dashboard");
    }
  }, []);

  useEffect(() => {
    if (user) {
      const savedCourses = sessionStorage.getItem(`courses_${user.email}`);
      if (savedCourses) setCourses(JSON.parse(savedCourses));
    }
  }, [user]);

  const saveCourses = (newCourses) => {
    setCourses(newCourses);
    if (user) sessionStorage.setItem(`courses_${user.email}`, JSON.stringify(newCourses));
  };

  const handleAuth = (email, password, isLogin) => {
    const users = JSON.parse(sessionStorage.getItem("users") || "[]");
    if (isLogin) {
      const foundUser = users.find((u) => u.email === email && u.password === password);
      if (foundUser) {
        setUser(foundUser);
        sessionStorage.setItem("currentUser", JSON.stringify(foundUser));
        setCurrentPage("dashboard");
        return true;
      }
      return false;
    } else {
      if (users.some((u) => u.email === email)) return false;
      const newUser = { email, password, name: email.split("@")[0] };
      users.push(newUser);
      sessionStorage.setItem("users", JSON.stringify(users));
      setCurrentPage("login");
      return true;
    }
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem("currentUser");
    setCurrentPage("intro");
    setCourses([]);
    setTimetable(null);
  };

  // ================= Timetable Generation =================
  const generateTimetable = () => {
    if (!courses.length) return null;

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const timeSlots = [
      "8:00-9:00",
      "9:00-10:00",
      "10:00-11:00",
      "11:00-12:00",
      "12:00-1:00",
      "1:00-2:00",
      "2:00-3:00",
      "3:00-4:00",
      "4:00-5:00"
    ];

    const schedule = {};
    days.forEach((day) => {
      schedule[day] = {};
      timeSlots.forEach((slot) => (schedule[day][slot] = null));
    });

    const sortedCourses = [...courses].sort((a, b) => b.credits - a.credits);

    // Schedule sessions according to credits
    sortedCourses.forEach((course) => {
      const sessionsNeeded = course.credits;
      let sessionsScheduled = 0;
      const preferredDays = course.preferredDays?.length > 0 ? course.preferredDays : days;
      let dayIndex = 0;
      while (sessionsScheduled < sessionsNeeded) {
        const day = preferredDays[dayIndex % preferredDays.length];
        for (let slot of timeSlots) {
          if (sessionsScheduled >= sessionsNeeded) break;
          if (!schedule[day][slot]) {
            schedule[day][slot] = {
              code: course.code,
              name: course.name,
              instructor: course.instructor,
              type: "Lecture",
              color: course.color
            };
            sessionsScheduled++;
          }
        }
        dayIndex++;
      }
    });

    return { schedule, days, timeSlots };
  };

  // ================= CSV Download =================
  const downloadCSV = () => {
    if (!timetable) return;
    const { schedule, days, timeSlots } = timetable;
    let csv = "Time," + days.join(",") + "\n";
    timeSlots.forEach((slot) => {
      const row = [slot];
      days.forEach((day) => {
        const c = schedule[day][slot];
        row.push(c ? `${c.code} (${c.type})` : "");
      });
      csv += row.join(",") + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "timetable.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ================= Pages =================
  const IntroPage = () => (
    <div style={styles.introContainer}>
      <div style={styles.introCard}>
        <div style={styles.introHeader}>
          <Calendar style={styles.introIcon} />
          <h1 style={styles.introTitle}>Smart Timetable Generator</h1>
          <p style={styles.introSubtitle}>Organize your academic schedule intelligently</p>
          <p style={styles.introCreatorText}>Created by</p>
          <p style={styles.introCreatorName}>CODESMITH COLLECTIVES</p>
        </div>
        <div style={styles.introSection}>
          <button style={styles.introButton} onClick={() => setCurrentPage("login")}>
            Get Started
          </button>
        </div>
      </div>
    </div>
  );

  const AuthPage = ({ isLogin }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = () => {
      setError("");
      if (!email || !password) {
        setError("Please fill in all fields");
        return;
      }
      const success = handleAuth(email, password, isLogin);
      if (!success) setError(isLogin ? "Invalid credentials" : "Email already registered");
    };

    return (
      <div style={styles.authContainer}>
        <div style={styles.authCard}>
          <div style={styles.authHeader}>
            <div style={styles.authIconWrapper}>
              <User style={{ width: 32, height: 32, color: "#2563eb" }} />
            </div>
            <h2>{isLogin ? "Welcome Back" : "Create Account"}</h2>
          </div>
          {error && <div style={styles.authError}>{error}</div>}
          <input
            type="email"
            placeholder="your.email@example.com"
            style={styles.authInput}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              style={styles.authInput}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              style={{
                position: "absolute",
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                border: "none",
                background: "none",
                cursor: "pointer",
                color: "#2563eb"
              }}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <button style={styles.authButton} onClick={handleSubmit}>
            {isLogin ? "Login" : "Register"}
          </button>
          <div
            style={styles.authToggle}
            onClick={() => setCurrentPage(isLogin ? "register" : "login")}
          >
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </div>
        </div>
      </div>
    );
  };

  const CourseForm = ({ course, onSave, onCancel }) => {
    const [formData, setFormData] = useState(
      course || { code: "", name: "", credits: 1, instructor: "", preferredDays: [], color: "#3B82F6" }
    );
    const colors = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6", "#F97316"];
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const handleSubmit = () => {
      if (!formData.code || !formData.name) return;
      onSave(formData);
    };
    return (
      <div style={styles.formOverlay}>
        <div style={styles.formCard}>
          <h3 style={{ marginBottom: "16px" }}>{course ? "Edit Course" : "Add New Course"}</h3>
          <input
            type="text"
            placeholder="Course Code"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            style={styles.authInput}
          />
          <input
            type="text"
            placeholder="Course Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            style={styles.authInput}
          />
          <input
            type="number"
            min={1}
            max={6}
            placeholder="Credits"
            value={formData.credits}
            onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) })}
            style={styles.authInput}
          />
          <input
            type="text"
            placeholder="Instructor"
            value={formData.instructor}
            onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
            style={styles.authInput}
          />
          <div style={{ marginBottom: 12 }}>
            <label>Preferred Days</label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {days.map((day) => (
                <button
                  key={day}
                  onClick={() =>
                    setFormData({
                      ...formData,
                      preferredDays: formData.preferredDays.includes(day)
                        ? formData.preferredDays.filter((d) => d !== day)
                        : [...formData.preferredDays, day]
                    })
                  }
                  style={{
                    padding: "6px 12px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    background: formData.preferredDays.includes(day) ? "#2563eb" : "#f3f4f6",
                    color: formData.preferredDays.includes(day) ? "#fff" : "#1f2937",
                    border: "none"
                  }}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Color</label>
            <div style={{ display: "flex", gap: 6 }}>
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setFormData({ ...formData, color })}
                  style={{
                    width: 32,
                    height: 32,
                    background: color,
                    border: formData.color === color ? "3px solid #93c5fd" : "none",
                    borderRadius: 6,
                    cursor: "pointer"
                  }}
                />
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={handleSubmit} style={styles.authButton}>
              Save
            </button>
            <button onClick={onCancel} style={{ ...styles.authButton, background: "#e5e7eb", color: "#1f2937" }}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  };

  const Dashboard = () => {
    const addCourse = (courseData) => {
      saveCourses([...courses, { ...courseData, id: Date.now() }]);
      setShowForm(false);
      setEditingCourse(null);
    };
    const updateCourse = (courseData) => {
      saveCourses(courses.map((c) => (c.id === editingCourse.id ? { ...courseData, id: c.id } : c)));
      setShowForm(false);
      setEditingCourse(null);
    };
    const deleteCourse = (id) => saveCourses(courses.filter((c) => c.id !== id));
    const handleGenerate = () => {
      const generated = generateTimetable();
      setTimetable(generated);
      setCurrentPage("timetable");
    };
    return (
      <div style={styles.dashboardContainer}>
        <nav style={styles.navbar}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Calendar style={{ width: 32, height: 32, color: "#2563eb" }} />
            <h1>Timetable Generator</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span>Welcome, {user.name}</span>
            <button onClick={handleLogout} style={styles.logoutButton}>
              <LogOut style={{ width: 16, height: 16 }} />
              Logout
            </button>
          </div>
        </nav>

        <div style={styles.dashboardContent}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <h2>My Courses</h2>
              <button onClick={() => setShowForm(true)} style={styles.authButton}>
                <Plus /> Add Course
              </button>
            </div>
            {courses.length === 0 ? (
              <div style={{ textAlign: "center", padding: 24 }}>
                <BookOpen style={{ width: 64, height: 64, color: "#9ca3af" }} />
                <p>No courses added yet</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                {courses.map((course) => (
                  <div
                    key={course.id}
                    style={{ borderLeft: `4px solid ${course.color}`, background: "#f9fafb", padding: 12, borderRadius: 8 }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <div>
                        <h3>{course.code}</h3>
                        <p>{course.name}</p>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => { setEditingCourse(course); setShowForm(true); }}>
                          <Edit2 />
                        </button>
                        <button onClick={() => deleteCourse(course.id)}>
                          <Trash2 />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {courses.length > 0 && (
            <div style={{ textAlign: "center", marginTop: 16 }}>
              <button onClick={handleGenerate} style={styles.introButton}>
                Generate Timetable
              </button>
            </div>
          )}
        </div>
        {showForm && (
          <CourseForm
            course={editingCourse}
            onSave={editingCourse ? updateCourse : addCourse}
            onCancel={() => { setShowForm(false); setEditingCourse(null); }}
          />
        )}
      </div>
    );
  };

  const TimetableView = () => {
    if (!timetable) return <Dashboard />;
    const { schedule, days, timeSlots } = timetable;

    return (
      <div style={styles.dashboardContainer}>
        <nav style={styles.navbar}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Calendar style={{ width: 32, height: 32, color: "#2563eb" }} />
            <h1>My Timetable</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span>Welcome, {user.name}</span>
            <button onClick={handleLogout} style={styles.logoutButton}>
              <LogOut style={{ width: 16, height: 16 }} />
              Logout
            </button>
          </div>
        </nav>
        <div style={{ overflowX: "auto", padding: 16 }}>
          <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 800 }}>
            <thead>
              <tr>
                <th style={styles.tableCell}>Time</th>
                {days.map((day) => (
                  <th key={day} style={styles.tableCell}>{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((slot) => (
                <tr key={slot}>
                  <td style={styles.tableCell}>{slot}</td>
                  {days.map((day) => {
                    const c = schedule[day][slot];
                    return (
                      <td key={day + slot} style={{ ...styles.tableCell, background: c ? c.color + "33" : "#fff" }}>
                        {c ? `${c.code} (${c.type})` : ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ textAlign: "center", marginTop: 16, display: "flex", justifyContent: "center", gap: 12 }}>
          <button style={styles.authButton} onClick={() => setCurrentPage("dashboard")}>
            ← Back to Dashboard
          </button>
          <button style={{ ...styles.authButton, background: "#10B981" }} onClick={downloadCSV}>
            <Download style={{ width: 16, height: 16, marginRight: 6 }} /> Download CSV
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {currentPage === "intro" && <IntroPage />}
      {currentPage === "login" && <AuthPage isLogin />}
      {currentPage === "register" && <AuthPage isLogin={false} />}
      {currentPage === "dashboard" && <Dashboard />}
      {currentPage === "timetable" && <TimetableView />}
    </>
  );
};

// === Styles ===
const styles = {
  introContainer: { minHeight: "100vh", background: "linear-gradient(to bottom right, #ebf8ff, #e0e7ff)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 },
  introCard: { maxWidth: 900, width: "100%", background: "#fff", borderRadius: 24, boxShadow: "0 10px 25px rgba(0,0,0,0.1)", overflow: "hidden" },
  introHeader: { background: "linear-gradient(to right, #2563eb, #4f46e5)", color: "#fff", padding: "48px 32px", textAlign: "center" },
  introIcon: { width: 64, height: 64, marginBottom: 16 },
  introTitle: { fontSize: 36, margin: "16px 0" },
  introSubtitle: { fontSize: 18, opacity: 0.85 },
  introCreatorText: { fontSize: 16, opacity: 0.75, marginTop: 24 },
  introCreatorName: { fontSize: 28, fontWeight: 700, marginTop: 4 },
  introSection: { padding: 32, textAlign: "center" },
  introButton: { padding: "16px 48px", background: "linear-gradient(to right, #2563eb, #4f46e5)", color: "#fff", border: "none", borderRadius: 12, fontSize: 18, fontWeight: 600, cursor: "pointer" },
  authContainer: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(to bottom right, #ebf8ff, #e0e7ff)", padding: 16 },
  authCard: { maxWidth: 400, width: "100%", background: "#fff", borderRadius: 24, padding: 32, boxShadow: "0 10px 25px rgba(0,0,0,0.1)" },
  authHeader: { textAlign: "center", marginBottom: 24 },
  authIconWrapper: { width: 64, height: 64, borderRadius: "50%", background: "#dbeafe", margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center" },
  authInput: { width: "100%", padding: "12px 16px", border: "1px solid #d1d5db", borderRadius: 12, marginBottom: 12, fontSize: 14 },
  authButton: { width: "100%", padding: 12, background: "#2563eb", color: "#fff", border: "none", borderRadius: 12, fontWeight: 600, fontSize: 16, cursor: "pointer" },
  authToggle: { color: "#2563eb", textAlign: "center", marginTop: 16, cursor: "pointer" },
  authError: { background: "#fee2e2", color: "#b91c1c", padding: "8px 12px", borderRadius: 8, marginBottom: 12, fontSize: 13 },
  dashboardContainer: { minHeight: "100vh", background: "#f9fafb" },
  navbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 32px", background: "#fff", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" },
  logoutButton: { display: "flex", alignItems: "center", gap: 4, background: "#ef4444", color: "#fff", border: "none", padding: "6px 12px", borderRadius: 8, cursor: "pointer" },
  dashboardContent: { padding: 32 },
  tableCell: { border: "1px solid #d1d5db", padding: 8, textAlign: "center" },
  formOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 },
  formCard: { background: "#fff", borderRadius: 12, padding: 24, width: 400, maxWidth: "90%" }
};

export default TimetableGenerator;
