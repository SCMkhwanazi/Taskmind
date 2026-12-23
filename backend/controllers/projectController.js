const {
    createProject,
    getProjectsByUser,
    getProjectById,
    updateProject,
    deleteProject
} = require("../models/Project");

// Create project
const addProject = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, description, color } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name is required."
            });
        }

        const projectId = await createProject(
            userId,
            name.trim(),
            description,
            color
        );

        res.status(201).json({
            success: true,
            message: "Project created successfully.",
            projectId
        });

    } catch (error) {
        console.error("Create project error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create project."
        });
    }
};

// Get all projects
const getProjects = async (req, res) => {
    try {
        const projects = await getProjectsByUser(req.user.id);

        res.status(200).json({
            success: true,
            projects
        });

    } catch (error) {
        console.error("Get projects error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve projects."
        });
    }
};

// Get single project
const getProject = async (req, res) => {
    try {
        const project = await getProjectById(
            req.params.id,
            req.user.id
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.status(200).json({
            success: true,
            project
        });

    } catch (error) {
        console.error("Get project error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve project."
        });
    }
};

// Update project
const editProject = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, description, color } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name is required."
            });
        }

        const affectedRows = await updateProject(
            req.params.id,
            userId,
            name.trim(),
            description,
            color || "#6366f1"
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Project updated successfully."
        });

    } catch (error) {
        console.error("Update project error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update project."
        });
    }
};

// Delete project
const removeProject = async (req, res) => {
    try {
        const affectedRows = await deleteProject(
            req.params.id,
            req.user.id
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Project deleted successfully."
        });

    } catch (error) {
        console.error("Delete project error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete project."
        });
    }
};

module.exports = {
    addProject,
    getProjects,
    getProject,
    editProject,
    removeProject
};
