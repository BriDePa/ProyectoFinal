import { Job } from "../models/job.models.js";


// role === "recruiter"

export const postJob = async (req, res) => {
    try {
        const { title, description, location, requirements, salary, jobType, experience, position, companyId } = req.body;

        const userId = req.id;

        if (!title || !description || !location || !requirements || !salary || !jobType || experience < 0 || !position || !companyId) {
            return res.status(400).json({
                message: "Falta Algo",
                success: false,
            })
        }

        const job = await Job.create({
            title,
            description,
            location,
            requirements: requirements.split(","),
            salary: Number(salary),
            jobType,
            experienceLevel: experience,
            position,
            company: companyId,
            created_by: userId,
        });

        return res.status(201).json({
            message: "Creado",
            job,
            success: true,
        })

    } catch (error) {
        console.log(error);
    }
}


// role === "student"

export const getAllJobs = async (req, res) => {
    try {
        const keyword = req.query.keyword || "";
        const query = {
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } },
            ]
        };

        const jobs = await Job.find(query).populate({
            path: "Compañía"
        }).sort({ createdAt: -1 });

        // we can use more than two populate at a time

        if (!jobs) {
            return res.status(404).json({
                message: "No se encontraron trabajos",
                success: false,
            })
        }

        return res.status(200).json({
            message: "",
            jobs,
            success: true,
        })


    } catch (error) {
        console.log(error);
    }
}


// role === "student"

export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;

        const job = await Job.findById(jobId).populate(
            {
                path: "Aplicaciones",
            }
        );
        if (!job) {
            res.status(404).json({
                message: "Trabajo no encontrado",
                success: false,
            })
        }

        return res.status(200).json({
            message: "No encontrado",
            job,
            success: true,
        })

    } catch (error) {
        console.log(error);
    }
}


// role === "recruiter"

export const getRecruiterJobs = async (req, res) => {
    try {
        const recruiterId = req.id;
        const jobs = await Job.find({ created_by: recruiterId }).populate(
            {
                path: "company",
                createdAt: -1,
            }
        );
        if (!jobs) {
            return res.status(404).json({
                message: "No jobs found",
                success: false,
            })
        }

        return res.status(200).json({
            message: "Jobs found",
            jobs,
            success: true,
        })


    } catch (error) {
        console.log(error);
    }
}

