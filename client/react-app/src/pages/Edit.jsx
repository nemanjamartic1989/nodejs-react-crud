import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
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
        .test("fileExists", "You must upload an image", value => value && value.length > 0),
});

const Edit = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const bookId = location.pathname.split("/")[2];
    const [book, setBook] = useState({});

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        resolver: yupResolver(schema),
    });

    useEffect(() => {
        const fetchBook = async () => {
            try {
                const res = await axios.get(`http://localhost:8800/books/${bookId}`);
                setBook(res.data);
                reset(res.data);
            } catch (err) {
                console.log("Error:", err);
            }
        };

        fetchBook();
    }, [bookId, reset]);

    const onSubmit = async (data) => {
        const formData = new FormData();
        formData.append("title", data.title);
        formData.append("description", data.description);
        formData.append("price", data.price);

        if (data.cover && data.cover[0]) {
            formData.append("cover", data.cover[0]);
        } else {
            formData.append("cover", book.cover);
        }

        try {
            await axios.put(`http://localhost:8800/books/${bookId}`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            toast.success("Book updated successfully!", {
                onClose: () => navigate("/"),
            });

        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="form">
            <h1>Edit Book</h1>
            <form onSubmit={handleSubmit(onSubmit)}>
                <input type="text" placeholder="Title" {...register("title")} />
                {errors.title && <p style={{ color: "red" }}>{errors.title.message}</p>}

                <textarea placeholder="Description" rows={5} {...register("description")} className="textarea"/>
                {errors.description && <p style={{ color: "red" }}>{errors.description.message}</p>}

                <input type="number" placeholder="Price" {...register("price")} />
                {errors.price && <p style={{ color: "red" }}>{errors.price.message}</p>}

                <input type="file" {...register("cover")} />
                {book.cover && <img src={`http://localhost:8800${book.cover}`} alt="Book cover" width="200px" />}
                {errors.cover && <p style={{ color: "red" }}>{errors.cover.message}</p>}

                <button className="form-button" type="submit">
                    Update
                </button>
            </form>
            <Link to="/">See all books</Link>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        </div>
    );
};

export default Edit;
