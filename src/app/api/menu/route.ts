import { NextResponse } from "next/server";

export async function GET() {
    try {
        const sheetUrl = process.env.SHEET_URL; // укажи в .env.local

        if (!sheetUrl) {
            return NextResponse.json(
                { error: "SHEET_URL не указан" },
                { status: 500 }
            );
        }

        const res = await fetch(sheetUrl);
        if (!res.ok) {
            return NextResponse.json(
                { error: "Ошибка получения данных из Google Sheets" },
                { status: 500 }
            );
        }

        const data = await res.json();
        return NextResponse.json(data);
    } catch (err: unknown) {
        if (err instanceof Error) {
            return NextResponse.json({ error: err.message }, { status: 500 });
        }
        return NextResponse.json({ error: "Неизвестная ошибка" }, { status: 500 });
    }
}
