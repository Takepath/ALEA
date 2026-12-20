import newsCsv from "../../assets/news.csv?raw";
import "./Help.css";

type News = {
    date: string;
    news: string;
};

const parseCsv = (csv: string): string[][] => {
    const rows: string[][] = [];
    let row: string[] = [];
    let field = "";
    let quoted = false;

    for (let i = 0; i < csv.length; i++) {
        const char = csv[i];
        if (quoted) {
            if (char === '"' && csv[i + 1] === '"') {
                field += '"';
                i++;
            } else if (char === '"') {
                quoted = false;
            } else {
                field += char;
            }
        } else if (char === '"' && field.length === 0) {
            quoted = true;
        } else if (char === ",") {
            row.push(field);
            field = "";
        } else if (char === "\n" || char === "\r") {
            if (char === "\r" && csv[i + 1] === "\n") i++;
            row.push(field);
            if (row.some((value) => value.trim() !== "")) rows.push(row);
            row = [];
            field = "";
        } else {
            field += char;
        }
    }

    row.push(field);
    if (row.some((value) => value.trim() !== "")) rows.push(row);
    return rows;
};

const [header, ...rows] = parseCsv(newsCsv);
const dateIndex = header.findIndex((value) => value.trim() === "date");
const newsIndex = header.findIndex((value) => value.trim() === "news");

const news:News[] = rows.flatMap((row) => {
    const date = row[dateIndex]?.trim();
    const news = row[newsIndex]?.trim();
    return date && news ? [{ date, news }] : [];
});

export default function Help() {
    return (
        <div className="help">
            <h1>使い方</h1>
            <ol>
                <li>右上の歯車マークから抽選アイテムを登録してね</li>
                <li>サイドバーから抽選演出を選んでね</li>
                <li>それぞれの抽選ボタンを押してね</li>
            </ol>
            <table>
                <thead>
                    <tr>
                        <th>おしらせ</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {news.map(({ date, news: message }) => (
                        <tr key={`${date}-${message}`}>
                            <td>{date}</td>
                            <td>{message}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
