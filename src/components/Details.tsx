import { useEffect, useState } from "react";
import type { Detail } from "../services/data";
import { details } from "../services/data";
import { syncRecords } from "../services/googleSync";

const STORAGE_KEY = "medicalDetails";

const emptyDetail = (): Detail => ({
    id: Date.now(),
    svcno: "",
    rank: "",
    name: "",
    mobile: "",
    email: "",
    medicalDate: "",
    expireOn: ""
});

// Load existing records from LocalStorage
const getInitialData = (): Detail[] => {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        const records = savedData !== null
            ? JSON.parse(savedData)
            : details;

        if (!Array.isArray(records)) return details;

        return records.map((item: Detail) => ({
            ...item,
            email: item.email ?? ""
        }));

    } catch {
        return details.map(item => ({
            ...item,
            email: item.email ?? ""
        }));
    }
};

const Details = () => {
    const [data, setData] = useState<Detail[]>(getInitialData);
    const [editId, setEditId] = useState<number | null>(null);
    const [editData, setEditData] = useState<Detail | null>(null);
    const [isAdding, setIsAdding] = useState(false);
    const [newData, setNewData] = useState<Detail>(emptyDetail());

    // Automatically synchronize records with Google Sheets
    useEffect(() => {
        void syncRecords(data);
    }, [data]);

    const sortedData = [...data].sort((a, b) =>
        a.svcno.localeCompare(b.svcno, undefined, { numeric: true })
    );

    // Update state and LocalStorage
    const updateData = (updatedData: Detail[]) => {
        setData(updatedData);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    };

    // Email validation
    const isValidEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    // Add new person
    const handleAdd = () => {
        setIsAdding(true);
        setNewData(emptyDetail());
        setEditId(null);
        setEditData(null);
    };

    // Save new person
    const handleAddSave = () => {
        if (
            !newData.svcno.trim() ||
            !newData.name.trim() ||
            !newData.email.trim() ||
            !newData.expireOn.trim()
        ) {
            alert("Please enter Service Number, Name, Mobile Number, Email and Expiry Date.");
            return;
        }

        if (!isValidEmail(newData.email)) {
            alert("Please enter a valid email address.");
            return;
        }

        updateData([...data, newData]);

        setIsAdding(false);
        setNewData(emptyDetail());
    };

    // Cancel adding
    const handleAddCancel = () => {
        setIsAdding(false);
        setNewData(emptyDetail());
    };

    // Handle new person inputs
    const handleNewChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        field: keyof Detail
    ) => {
        setNewData({
            ...newData,
            [field]: e.target.value
        });
    };

    // Edit record
    const handleEdit = (detail: Detail) => {
        setEditId(detail.id);
        setEditData({ ...detail });
        setIsAdding(false);
    };

    // Handle edit inputs
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        field: keyof Detail
    ) => {
        if (!editData) return;

        setEditData({
            ...editData,
            [field]: e.target.value
        });
    };

    // Save edited record
    const handleSave = () => {
        if (!editData) return;

        if (
            !editData.email.trim() ||
            !editData.expireOn.trim()
        ) {
            alert("Please enter Email and Expiry Date.");
            return;
        }

        if (!isValidEmail(editData.email)) {
            alert("Please enter a valid email address.");
            return;
        }

        updateData(
            data.map(item =>
                item.id === editData.id ? editData : item
            )
        );

        setEditId(null);
        setEditData(null);
    };

    // Cancel editing
    const handleCancel = () => {
        setEditId(null);
        setEditData(null);
    };

    // Delete record
    const handleDelete = (id: number) => {
        if (!window.confirm("Are you sure you want to delete this record?")) {
            return;
        }

        updateData(data.filter(item => item.id !== id));
    };

    // Compact input
    const renderInput = (
        value: string,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    ) => (
        <input
            className="input input-xs h-6 min-h-0 w-full min-w-0 px-1 bg-white text-black text-xs"
            value={value}
            onChange={onChange}
        />
    );

    const isExpiringSoon = (expireOn: string) => {
        if (!expireOn) return false;

        // Support YYYY.MM.DD and YYYY-MM-DD
        const parts = expireOn.replace(/\./g, "-").split("-");

        if (parts.length !== 3) return false;

        const [year, month, day] = parts.map(Number);

        if (!year || !month || !day) return false;

        // Calculate using calendar dates
        const expiryDate = Date.UTC(year, month - 1, day);

        const today = new Date();
        const todayDate = Date.UTC(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        );

        const daysRemaining = Math.round(
            (expiryDate - todayDate) / (1000 * 60 * 60 * 24)
        );

        return daysRemaining <= 30;
    };

    const buttonStyle = "btn btn-xs h-6 min-h-0 px-2 whitespace-nowrap";


    return (
        <div className="w-full max-w-200 min-w-0 mx-auto">

            {/* Add Button */}
            <div className="mb-2 w-full">
                <button
                    className="px-2 py-1 text-[0.65rem] font-semibold rounded-sm text-white bg-blue-800 hover:bg-blue-900 cursor-pointer disabled:opacity-50"
                    onClick={handleAdd}
                    disabled={isAdding || editId !== null}
                >
                    Add
                </button>
            </div>

            {/* Responsive Table */}
            <div className="w-full max-w-full overflow-x-auto overscroll-x-contain rounded-lg  bg-base-100">

                <table className="table table-xs font-semibold w-full min-w-200 table-fixed text-xs [&_th]:px-2 [&_th]:py-2 [&_td]:px-2 [&_td]:py-2">

                    <colgroup>
                        <col className="w-5" />
                        <col className="w-10" />
                        <col className="w-14" />
                        <col className="w-15" />
                        <col className="w-18" />
                        <col className="w-10" />
                        <col className="w-10" />
                        <col className="w-8" />
                        <col className="w-8" />
                    </colgroup>

                    <thead>
                        <tr className="bg-blue-800 text-white font-semibold text-xs">
                            <th>S/N</th>
                            <th>Svc No.</th>
                            <th>Rank</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Medical Date</th>
                            <th>Expire On</th>
                            <th></th>
                            <th></th>
                        </tr>
                    </thead>

                    <tbody className="bg-white text-blue-800">

                        {/* New Person */}
                        {isAdding && (
                            <tr className="bg-blue-200">
                                <th>New</th>

                                <td>
                                    {renderInput(newData.svcno, e => handleNewChange(e, "svcno"))}
                                </td>

                                <td>
                                    {renderInput(newData.rank, e => handleNewChange(e, "rank"))}
                                </td>

                                <td>
                                    {renderInput(newData.name, e => handleNewChange(e, "name"))}
                                </td>

                                <td>
                                    {renderInput(newData.email, e => handleNewChange(e, "email"))}
                                </td>

                                <td>
                                    {renderInput(newData.medicalDate, e => handleNewChange(e, "medicalDate"))}
                                </td>

                                <td>
                                    {renderInput(newData.expireOn, e => handleNewChange(e, "expireOn"))}
                                </td>

                                <td>
                                    <button
                                        className={`${buttonStyle} btn-success text-white`}
                                        onClick={handleAddSave}
                                    >
                                        Save
                                    </button>
                                </td>

                                <td>
                                    <button
                                        className={`${buttonStyle} btn-neutral`}
                                        onClick={handleAddCancel}
                                    >
                                        Cancel
                                    </button>
                                </td>
                            </tr>
                        )}

                        {/* Existing Records */}
                        {sortedData.map((detail, index) => {
                            const isEditing = editId === detail.id;

                            return (
                                <tr
                                    key={detail.id}
                                    className="hover:bg-blue-500 hover:text-white"
                                >

                                    <th>{index + 1}.</th>

                                    <td>
                                        {isEditing
                                            ? renderInput(editData?.svcno ?? "", e => handleChange(e, "svcno"))
                                            : detail.svcno}
                                    </td>

                                    <td>
                                        {isEditing
                                            ? renderInput(editData?.rank ?? "", e => handleChange(e, "rank"))
                                            : detail.rank}
                                    </td>

                                    <td>
                                        {isEditing
                                            ? renderInput(editData?.name ?? "", e => handleChange(e, "name"))
                                            : detail.name}
                                    </td>

                                    <td>
                                        {isEditing
                                            ? renderInput(editData?.email ?? "", e => handleChange(e, "email"))
                                            : detail.email}
                                    </td>

                                    <td>
                                        {isEditing
                                            ? renderInput(editData?.medicalDate ?? "", e => handleChange(e, "medicalDate"))
                                            : detail.medicalDate}
                                    </td>

                                    <td>
                                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                                            <span
                                                className={`w-2 h-2 rounded-full shrink-0 animate-slow-blink ${isExpiringSoon(detail.expireOn)
                                                    ? "bg-red-500"
                                                    : "bg-green-500"
                                                    }`}
                                            />

                                            {isEditing
                                                ? renderInput(editData?.expireOn ?? "", e => handleChange(e, "expireOn"))
                                                : detail.expireOn}
                                        </span>
                                    </td>

                                    <td>
                                        {isEditing ? (
                                            <button
                                                className={`${buttonStyle} btn-success text-white`}
                                                onClick={handleSave}
                                            >
                                                Save
                                            </button>
                                        ) : (
                                            <button
                                                className={`${buttonStyle} btn-warning`}
                                                onClick={() => handleEdit(detail)}
                                            >
                                                Edit
                                            </button>
                                        )}
                                    </td>

                                    <td>
                                        {isEditing ? (
                                            <button
                                                className={`${buttonStyle} btn-neutral`}
                                                onClick={handleCancel}
                                            >
                                                Cancel
                                            </button>
                                        ) : (
                                            <button
                                                className={`${buttonStyle} btn-error text-white`}
                                                onClick={() => handleDelete(detail.id)}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </td>

                                </tr>
                            );
                        })}

                    </tbody>
                </table>

                {data.length === 0 && !isAdding && (
                    <p className="text-center p-4 text-gray-500 text-xs">
                        No records available.
                    </p>
                )}

            </div>

            {/* Mobile Scroll Hint */}
            <p className="text-center text-white/70 text-[0.6rem] mt-2 sm:hidden">
                Swipe horizontally to view all columns
            </p>

        </div>
    );

};

export default Details;
