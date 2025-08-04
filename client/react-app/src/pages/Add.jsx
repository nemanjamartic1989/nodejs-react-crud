import React from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const schema = yup.object().shape({
    title: yup.string().required("Title is required"),
    description: yup.string().required("Description is required"),
    price: yup
        .number()
        .typeError("Price must be a number")
        .positive("Price must be positive")
        .required("Price is required"),
    cover: yup
        .mixed()
        .required("Cover is required")
        .test("fileExists", "You must upload an image", value => value && value.length > 0),
});

const Add = () => {
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(schema),
    });

    const onSubmit = async (data) => {
        const formData = new FormData();
        formData.append("title", data.title);
        formData.append("description", data.description);
        formData.append("price", data.price);
        formData.append("cover", data.cover[0]);

        try {
            await axios.post("http://localhost:8800/books", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            toast.success("Book added successfully!", {
                onClose: () => navigate("/"),
            });
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="form">
            <h1>Add New Book</h1>
            <form onSubmit={handleSubmit(onSubmit)} encType="multipart/form-data">
                <input type="text" placeholder="Title" {...register("title")} />
                {errors.title && <p style={{ color: "red" }}>{errors.title.message}</p>}

                <textarea placeholder="Description" rows={5} {...register("description")} className="textarea"/>
                {errors.description && <p style={{ color: "red" }}>{errors.description.message}</p>}

                <input type="number" placeholder="Price" {...register("price")} />
                {errors.price && <p style={{ color: "red" }}>{errors.price.message}</p>}

                <input type="file" {...register("cover")} />
                {errors.cover && <p style={{ color: "red" }}>{errors.cover.message}</p>}

                <button className="form-button" type="submit">Add</button>
            </form>
            <Link to="/">See all books</Link>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        </div>
    );
};

export default Add;
