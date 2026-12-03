
const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL;

export const syncRecords = async (records: unknown[]) => {
    console.log("Starting Google synchronization...");
    console.log("Records:", records);
    console.log("Google URL:", GOOGLE_SCRIPT_URL);

    if (!GOOGLE_SCRIPT_URL) {
        console.error("Google Script URL is missing!");
        return;
    }

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "text/plain;charset=utf-8",
            },
            body: JSON.stringify({ records }),
        });

        console.log("Request submitted to Google Apps Script.");

    } catch (error) {
        console.error("Google synchronization failed:", error);
    }
};
