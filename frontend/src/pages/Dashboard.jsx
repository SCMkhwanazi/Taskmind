import { useEffect, useState } from "react";

import {
    Brain,
    LayoutDashboard,
    FileText,
    CheckSquare,
    CalendarDays,
    FolderKanban,
    Settings,
    LogOut,
    Plus,
    Clock,
    ArrowRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

const Dashboard = () => {
    const { user, logout } = useAuth();

    // Dashboard data
    const [stats, setStats] = useState({
        totalNotes: 0,
        pendingTasks: 0,
        completedTasks: 0,
        overdueTasks: 0
    });

    const [recentNotes, setRecentNotes] = useState([]);
    const [upcomingTasks, setUpcomingTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch dashboard information
    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get("/dashboard");

                setStats(response.data.stats);
                setRecentNotes(response.data.recentNotes);
                setUpcomingTasks(response.data.upcomingTasks);

            } catch (err) {
                console.error("Dashboard loading error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard information."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    // Statistics cards
    const statCards = [
        {
            title: "Total Notes",
            value: Number(stats.totalNotes),
            icon: FileText,
            color: "#6366f1",
            background: "#eef2ff"
        },
        {
            title: "Pending Tasks",
            value: Number(stats.pendingTasks),
            icon: CheckSquare,
            color: "#f59e0b",
            background: "#fffbeb"
        },
        {
            title: "Completed Tasks",
            value: Number(stats.completedTasks),
            icon: CheckSquare,
            color: "#10b981",
            background: "#ecfdf5"
        },
        {
            title: "Overdue Tasks",
            value: Number(stats.overdueTasks),
            icon: Clock,
            color: "#ef4444",
            background: "#fef2f2"
        }
    ];

    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <aside className="dashboard-sidebar">

                <div className="sidebar-brand">
                    <div className="sidebar-logo">
                        <Brain size={24} />
                    </div>

                    <h4>TaskMind</h4>
                </div>

                <div className="sidebar-menu">

                    <p className="sidebar-label">MENU</p>

                    <a href="/dashboard" className="sidebar-link active">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </a>

                    <a href="/notes" className="sidebar-link">
                        <FileText size={19} />
                        My Notes
                    </a>

                    <a href="/tasks" className="sidebar-link">
                        <CheckSquare size={19} />
                        My Tasks
                    </a>

                    <a href="/projects" className="sidebar-link">
                        <FolderKanban size={19} />
                        Projects
                    </a>

                    <a href="/planner" className="sidebar-link">
                        <CalendarDays size={19} />
                        Daily Planner
                    </a>

                    <p className="sidebar-label sidebar-bottom-label">
                        ACCOUNT
                    </p>

                    <a href="/settings" className="sidebar-link">
                        <Settings size={19} />
                        Settings
                    </a>

                </div>

                {/* Logged-in User */}
                <div className="sidebar-user">

                    <div className="user-avatar">
                        {user?.full_name?.charAt(0).toUpperCase() || "U"}
                    </div>

                    <div className="user-details">
                        <strong>
                            {user?.full_name || "User"}
                        </strong>

                        <small>
                            {user?.email || ""}
                        </small>
                    </div>

                    <button
                        className="logout-button"
                        onClick={logout}
                        title="Logout"
                    >
                        <LogOut size={18} />
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="dashboard-main">

                {/* Header */}
                <header className="dashboard-header">

                    <div>
                        <h2>Dashboard</h2>

                        <p>
                            Here's what's happening with your tasks today.
                        </p>
                    </div>

                    <button className="btn btn-primary dashboard-create-btn">
                        <Plus size={18} />
                        New Note
                    </button>

                </header>

                {/* Error Message */}
                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {/* Welcome Section */}
                <section className="welcome-section">

                    <div>
                        <h3>
                            Welcome back,{" "}
                            {user?.full_name?.split(" ")[0] || "there"}!
                        </h3>

                        <p>
                            Ready to turn your thoughts into action?
                            Let's get organised.
                        </p>
                    </div>

                    <Brain size={55} className="welcome-icon" />

                </section>

                {/* Statistics */}
                <section className="stats-grid">

                    {statCards.map((stat, index) => {
                        const Icon = stat.icon;

                        return (
                            <div className="stat-card" key={index}>

                                <div
                                    className="stat-icon"
                                    style={{
                                        color: stat.color,
                                        background: stat.background
                                    }}
                                >
                                    <Icon size={22} />
                                </div>

                                <div>
                                    <p>{stat.title}</p>
                                    <h3>
                                        {loading ? "..." : stat.value}
                                    </h3>
                                </div>

                            </div>
                        );
                    })}

                </section>

                {/* Recent Notes and Upcoming Tasks */}
                <section className="dashboard-content-grid">

                    {/* Recent Notes */}
                    <div className="dashboard-panel">

                        <div className="panel-heading">

                            <div>
                                <h4>Recent Notes</h4>
                                <p>Your latest captured thoughts</p>
                            </div>

                            <a href="/notes">
                                View all <ArrowRight size={15} />
                            </a>

                        </div>

                        {loading ? (

                            <p className="text-muted text-center py-4">
                                Loading notes...
                            </p>

                        ) : recentNotes.length === 0 ? (

                            <div className="empty-state">
                                <FileText size={35} />

                                <h5>No notes yet</h5>

                                <p>
                                    Your notes will appear here once you create them.
                                </p>
                            </div>

                        ) : (

                            <div className="dashboard-list">

                                {recentNotes.map((note) => (
                                    <div
                                        className="dashboard-list-item"
                                        key={note.id}
                                    >
                                        <div>
                                            <h6>{note.title}</h6>

                                            <small>
                                                {new Date(
                                                    note.created_at
                                                ).toLocaleDateString("en-ZA")}
                                            </small>

                                            {note.summary && (
                                                <p>{note.summary}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}

                            </div>

                        )}

                    </div>

                    {/* Upcoming Tasks */}
                    <div className="dashboard-panel">

                        <div className="panel-heading">

                            <div>
                                <h4>Upcoming Tasks</h4>
                                <p>What needs your attention</p>
                            </div>

                            <a href="/tasks">
                                View all <ArrowRight size={15} />
                            </a>

                        </div>

                        {loading ? (

                            <p className="text-muted text-center py-4">
                                Loading tasks...
                            </p>

                        ) : upcomingTasks.length === 0 ? (

                            <div className="empty-state">
                                <CheckSquare size={35} />

                                <h5>No upcoming tasks</h5>

                                <p>
                                    Tasks extracted from your notes will appear here.
                                </p>
                            </div>

                        ) : (

                            <div className="dashboard-list">

                                {upcomingTasks.map((task) => (
                                    <div
                                        className="dashboard-list-item"
                                        key={task.id}
                                    >
                                        <div>
                                            <h6>{task.title}</h6>

                                            <small>
                                                {task.due_date
                                                    ? `Due: ${new Date(
                                                        task.due_date
                                                    ).toLocaleDateString("en-ZA")}`
                                                    : "No due date"}
                                            </small>

                                            <p>
                                                Priority: {task.priority}
                                            </p>
                                        </div>

                                        <span
                                            className={`task-status ${task.status}`}
                                        >
                                            {task.status.replace("_", " ")}
                                        </span>

                                    </div>
                                ))}

                            </div>

                        )}

                    </div>

                </section>

            </main>

        </div>
    );
};

export default Dashboard;
