import { useEffect, useMemo, useState } from "react";
import {
    Brain,
    LayoutDashboard,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    CheckSquare,
    FolderKanban,
    Settings,
    LogOut, 
    FileText,
    Plus,
    CheckCircle2,
    Clock3,
    ListTodo
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const getLocalDate = (date = new Date()) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const formatDate = (date) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
        "en-ZA",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
};

function DailyPlanner() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [selectedDate, setSelectedDate] = useState(getLocalDate());
    const [tasks, setTasks] = useState([]);
    const [availableTasks, setAvailableTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState("");
    const [plannedDate, setPlannedDate] = useState(getLocalDate());
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const fetchPlannerTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/planner", {
                params: { date: selectedDate }
            });

            setTasks(response.data.tasks || []);
        } catch (err) {
            console.error("Planner error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load your planner."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchAvailableTasks = async () => {
        try {
            const response = await API.get("/tasks");

            const unscheduled = (response.data.tasks || []).filter(
                (task) =>
                    !task.due_date &&
                    task.status !== "completed"
            );

            setAvailableTasks(unscheduled);
        } catch (err) {
            console.error("Available tasks error:", err);
        }
    };

    useEffect(() => {
        fetchPlannerTasks();
    }, [selectedDate]);

    const completedTasks = useMemo(
        () => tasks.filter((task) => task.status === "completed"),
        [tasks]
    );

    const pendingTasks = tasks.length - completedTasks.length;

    const progress = tasks.length
        ? Math.round((completedTasks.length / tasks.length) * 100)
        : 0;

    const changeDate = (days) => {
        const date = new Date(`${selectedDate}T00:00:00`);
        date.setDate(date.getDate() + days);
        setSelectedDate(getLocalDate(date));
    };

    const handleScheduleTask = async (e) => {
        e.preventDefault();

        if (!selectedTask) {
            setError("Please select a task.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            await API.post("/planner", {
                taskId: Number(selectedTask),
                plannedDate
            });

            setShowTaskModal(false);
            setSelectedTask("");
            setPlannedDate(selectedDate);

            if (plannedDate === selectedDate) {
                await fetchPlannerTasks();
            }

            await fetchAvailableTasks();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to schedule this task."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (taskId, status) => {
        try {
            await API.put(`/tasks/${taskId}/status`, { status });
            await fetchPlannerTasks();
        } catch (err) {
            console.error("Status update error:", err);
            setError("Unable to update task status.");
        }
    };

    const openTaskModal = async () => {
        setError("");
        setSelectedTask("");
        setPlannedDate(selectedDate);
        setShowTaskModal(true);
        await fetchAvailableTasks();
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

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

                    <a href="/dashboard" className="sidebar-link">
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

                    <a href="/planner" className="sidebar-link active">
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

            <main className="dashboard-main">

                <div className="dashboard-header">
                    <div>
                        <h2>Daily Planner</h2>
                        <p>Organise your day and stay on top of your work.</p>
                    </div>

                    <button
                        className="btn btn-primary dashboard-create-btn"
                        onClick={openTaskModal}
                    >
                        <Plus size={18} />
                        Schedule Task
                    </button>
                </div>

                <section className="planner-date-card">

                    <div className="planner-date-info">
                        <div className="planner-date-icon">
                            <CalendarDays size={23} />
                        </div>

                        <div>
                            <span>YOUR PLANNER</span>
                            <h2>{formatDate(selectedDate)}</h2>
                        </div>
                    </div>

                    <div className="planner-date-controls">

                        <button
                            onClick={() => setSelectedDate(getLocalDate())}
                        >
                            Today
                        </button>

                        <button onClick={() => changeDate(-1)}>
                            <ChevronLeft size={18} />
                        </button>

                        <button onClick={() => changeDate(1)}>
                            <ChevronRight size={18} />
                        </button>

                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />

                    </div>

                </section>

                <section className="planner-stats">

                    <div className="planner-stat-card">
                        <div className="planner-stat-icon blue">
                            <ListTodo size={21} />
                        </div>
                        <div>
                            <span>Total Tasks</span>
                            <h3>{tasks.length}</h3>
                        </div>
                    </div>

                    <div className="planner-stat-card">
                        <div className="planner-stat-icon orange">
                            <Clock3 size={21} />
                        </div>
                        <div>
                            <span>Remaining</span>
                            <h3>{pendingTasks}</h3>
                        </div>
                    </div>

                    <div className="planner-stat-card">
                        <div className="planner-stat-icon green">
                            <CheckCircle2 size={21} />
                        </div>
                        <div>
                            <span>Completed</span>
                            <h3>{completedTasks.length}</h3>
                        </div>
                    </div>

                </section>

                <section className="planner-progress-card">

                    <div className="planner-progress-heading">
                        <div>
                            <h3>Daily Progress</h3>
                            <p>Your progress for the selected day.</p>
                        </div>

                        <strong>{progress}%</strong>
                    </div>

                    <div className="planner-progress-track">
                        <div
                            className="planner-progress-fill"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                </section>

                <section className="planner-tasks-section">

                    <div className="planner-section-heading">
                        <div>
                            <h2>My Schedule</h2>
                            <p>Tasks planned for this day.</p>
                        </div>

                        <span>{tasks.length} tasks</span>
                    </div>

                    {error && (
                        <div className="alert alert-danger">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="planner-empty">
                            Loading your schedule...
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="planner-empty">
                            <CalendarDays size={40} />
                            <h3>No tasks planned yet</h3>
                            <p>
                                Tasks with due dates will appear here
                                automatically. You can also schedule
                                tasks without due dates.
                            </p>

                            <button
                                className="btn btn-primary dashboard-create-btn"
                                onClick={openTaskModal}
                            >
                                <Plus size={17} />
                                Schedule a Task
                            </button>
                        </div>
                    ) : (
                        <div className="planner-task-list">

                            {tasks.map((task) => (
                                <div
                                    className="planner-task-card"
                                    key={task.id}
                                >
                                    <div className="planner-task-main">

                                        <div className={`planner-task-status ${task.status}`}>
                                            {task.status === "completed"
                                                ? <CheckCircle2 size={20} />
                                                : <Clock3 size={20} />}
                                        </div>

                                        <div className="planner-task-details">
                                            <h3>{task.title}</h3>

                                            {task.description && (
                                                <p>{task.description}</p>
                                            )}

                                            <div className="planner-task-meta">

                                                {task.project_name && (
                                                    <span className="planner-project-tag">
                                                        {task.project_name}
                                                    </span>
                                                )}

                                                <span className={`planner-priority ${task.priority}`}>
                                                    {task.priority}
                                                </span>

                                                <span className="planner-task-source">
                                                    {task.planner_source === "due_date"
                                                        ? "Due today"
                                                        : "Scheduled"}
                                                </span>

                                                {task.owner && (
                                                    <span>Owner: {task.owner}</span>
                                                )}

                                            </div>
                                        </div>

                                    </div>

                                    <select
                                        className="planner-status-select"
                                        value={task.status}
                                        onChange={(e) =>
                                            handleStatusChange(
                                                task.id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>

                                </div>
                            ))}

                        </div>
                    )}

                </section>

            </main>

            {showTaskModal && (
                <div className="project-modal-overlay">

                    <div className="project-modal planner-modal">

                        <div className="project-modal-header">
                            <div>
                                <h2>Schedule a Task</h2>
                                <p>
                                    Add an existing task to your daily plan.
                                </p>
                            </div>

                            <button
                                className="project-modal-close"
                                onClick={() => setShowTaskModal(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="planner-modal-overlay">
                            <div className="planner-modal-content">
                        <form onSubmit={handleScheduleTask}>

                            <div className="project-form-group">
                                <label>Select Task</label>

                                <select
                                    value={selectedTask}
                                    onChange={(e) => setSelectedTask(e.target.value)}
                                    required
                                >
                                    <option value="">Choose a task</option>

                                    {availableTasks.map((task) => (
                                        <option
                                            key={task.id}
                                            value={task.id}
                                        >
                                            {task.title}
                                            {task.project_name
                                                ? ` — ${task.project_name}`
                                                : ""}
                                        </option>
                                    ))}
                                </select>

                                {availableTasks.length === 0 && (
                                    <small>
                                        No unscheduled tasks available.
                                    </small>
                                )}
                            </div>

                            <div className="project-form-group">
                                <label>Planned Date</label>

                                <input
                                    type="date"
                                    value={plannedDate}
                                    onChange={(e) => setPlannedDate(e.target.value)}
                                    required
                                />
                            </div>

                            {error && (
                                <div className="alert alert-danger">
                                    {error}
                                </div>
                            )}

                            <div className="project-modal-actions">
                                <button
                                    type="button"
                                    className="project-cancel-btn"
                                    onClick={() => setShowTaskModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="dashboard-create-btn"
                                    disabled={saving || availableTasks.length === 0}
                                >
                                    {saving ? "Scheduling..." : "Add to Planner"}
                                </button>
                            </div>

                        </form>
                            </div>
                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default DailyPlanner;
