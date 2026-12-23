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
    Pencil,
    Trash2,
    X,
    FolderOpen
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

const Projects = () => {
    const { user, logout } = useAuth();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        color: "#6366f1"
    });

    const colors = [
        "#6366f1",
        "#0ea5e9",
        "#10b981",
        "#f59e0b",
        "#ef4444",
        "#ec4899",
        "#8b5cf6",
        "#64748b"
    ];

    // Fetch projects
    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/projects");

            setProjects(response.data.projects || []);

        } catch (err) {
            console.error("Projects loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load projects."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    // Open create modal
    const openCreateModal = () => {
        setEditingProject(null);

        setFormData({
            name: "",
            description: "",
            color: "#6366f1"
        });

        setError("");
        setShowModal(true);
    };

    // Open edit modal
    const openEditModal = (project) => {
        setEditingProject(project);

        setFormData({
            name: project.name,
            description: project.description || "",
            color: project.color || "#6366f1"
        });

        setError("");
        setShowModal(true);
    };

    // Form input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Save project
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            setError("Project name is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingProject) {
                await API.put(
                    `/projects/${editingProject.id}`,
                    formData
                );

                setSuccess("Project updated successfully.");

            } else {
                await API.post("/projects", formData);

                setSuccess("Project created successfully.");
            }

            setShowModal(false);

            await fetchProjects();

        } catch (err) {
            console.error("Project save error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save project."
            );

        } finally {
            setSaving(false);
        }
    };

    // Delete project
    const handleDelete = async (projectId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project? Its notes and tasks will not be deleted, but they will no longer belong to this project."
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await API.delete(`/projects/${projectId}`);

            setSuccess("Project deleted successfully.");

            await fetchProjects();

        } catch (err) {
            console.error("Project delete error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to delete project."
            );
        }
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

                    <a href="/projects" className="sidebar-link active">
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

                <div className="sidebar-user">

                    <div className="user-avatar">
                        {user?.full_name?.charAt(0).toUpperCase() || "U"}
                    </div>

                    <div className="user-details">
                        <strong>{user?.full_name || "User"}</strong>
                        <small>{user?.email || ""}</small>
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

                <header className="dashboard-header">

                    <div>
                        <h2>My Projects</h2>
                        <p>
                            Organise your notes and tasks into projects.
                        </p>
                    </div>

                    <button
                        className="btn btn-primary dashboard-create-btn"
                        onClick={openCreateModal}
                    >
                        <Plus size={18} />
                        New Project
                    </button>

                </header>

                {/* Messages */}
                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}

                {/* Project Count */}
                <div className="projects-summary">
                    <div>
                        <h5>{projects.length}</h5>
                        <p>Total Projects</p>
                    </div>

                    <FolderKanban size={35} />
                </div>

                {/* Projects Grid */}
                {loading ? (

                    <div className="projects-loading">
                        Loading projects...
                    </div>

                ) : projects.length === 0 ? (

                    <div className="projects-empty">

                        <FolderOpen size={45} />

                        <h4>No projects yet</h4>

                        <p>
                            Create your first project to start organising
                            your notes and tasks.
                        </p>

                        <button
                            className="btn btn-primary"
                            onClick={openCreateModal}
                        >
                            <Plus size={18} />
                            Create Project
                        </button>

                    </div>

                ) : (

                    <div className="projects-grid">

                        {projects.map((project) => (

                            <div
                                className="project-card"
                                key={project.id}
                            >

                                <div
                                    className="project-card-color"
                                    style={{
                                        background: project.color
                                    }}
                                />

                                <div className="project-card-content">

                                    <div className="project-card-heading">

                                        <div
                                            className="project-folder-icon"
                                            style={{
                                                color: project.color,
                                                background: `${project.color}18`
                                            }}
                                        >
                                            <FolderKanban size={23} />
                                        </div>

                                        <div className="project-actions">

                                            <button
                                                onClick={() => openEditModal(project)}
                                                title="Edit project"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                onClick={() => handleDelete(project.id)}
                                                title="Delete project"
                                                className="delete-project-btn"
                                            >
                                                <Trash2 size={16} />
                                            </button>

                                        </div>

                                    </div>

                                    <h4>{project.name}</h4>

                                    <p className="project-description">
                                        {project.description ||
                                            "No description provided."}
                                    </p>

                                    <div className="project-card-stats">

                                        <span>
                                            <FileText size={15} />
                                            {project.total_notes} Notes
                                        </span>

                                        <span>
                                            <CheckSquare size={15} />
                                            {project.total_tasks} Tasks
                                        </span>

                                    </div>

                                    <small className="project-created">
                                        Created{" "}
                                        {new Date(
                                            project.created_at
                                        ).toLocaleDateString("en-ZA")}
                                    </small>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </main>

            {/* Create / Edit Modal */}
            {showModal && (

                <div className="project-modal-overlay">

                    <div className="project-modal">

                        <div className="project-modal-header">

                            <div>
                                <h4>
                                    {editingProject
                                        ? "Edit Project"
                                        : "Create New Project"}
                                </h4>

                                <p>
                                    Give your project a name and description.
                                </p>
                            </div>

                            <button
                                className="modal-close-btn"
                                onClick={() => setShowModal(false)}
                            >
                                <X size={21} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">
                                <label className="form-label">
                                    Project Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    placeholder="e.g. Job Applications"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    className="form-control"
                                    rows="3"
                                    placeholder="What is this project about?"
                                    value={formData.description}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="mb-4">
                                <label className="form-label">
                                    Project Colour
                                </label>

                                <div className="project-color-options">

                                    {colors.map((color) => (

                                        <button
                                            key={color}
                                            type="button"
                                            className={`project-color-option ${
                                                formData.color === color
                                                    ? "selected"
                                                    : ""
                                            }`}
                                            style={{
                                                background: color
                                            }}
                                            onClick={() => setFormData({
                                                ...formData,
                                                color
                                            })}
                                        />

                                    ))}

                                </div>
                            </div>

                            <div className="project-modal-footer">

                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingProject
                                            ? "Save Changes"
                                            : "Create Project"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
};

export default Projects;
