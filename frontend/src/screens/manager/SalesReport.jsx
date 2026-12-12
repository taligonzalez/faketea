import activeIndicator from '../../assets/salesreport/active-indicator.svg';
import './SalesReport.css';
import { useState, useCallback } from 'react';
import { getDrinksAndToppingsSalesReport, getEdibleInvSalesReport, getNonedibleInvSalesReport } from '../../api.js';
import {Chart, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import {Link} from "react-router-dom";

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const dateRows = ['From', 'To'];
const dateParts = ['Year', 'Month', 'Day'];

function buildDate({ Year, Month, Day }) {
    if (!Year || !Month || !Day) return null;

    const y = Number(Year), m = Number(Month), d = Number(Day);

    // Reject non-numeric or clearly invalid ranges
    if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;

    const pad = (v, n) => String(v).padStart(n, '0');
    return `${pad(y, 4)}-${pad(m, 2)}-${pad(d, 2)}`;
}

export default function SalesReport() {
    // Date inputs: { From: { Year, Month, Day }, To: { Year, Month, Day } }
    const [dates, setDates] = useState({
        From: { Year: '', Month: '', Day: '' },
        To:   { Year: '', Month: '', Day: '' },
    });

    // Report data for each panel.
    const [drinkToppingReport, setDrinkToppingReport] = useState([]);
    const [edibleReport, setEdibleReport] = useState([]);
    const [nonedibleReport, setNonedibleReport] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const setDatePart = (row, part, value) => {
        setDates(prev => ({ ...prev, [row]: { ...prev[row], [part]: value } }));
    };

    const handleSort = useCallback(async () => {
        const from = buildDate(dates.From);
        const to = buildDate(dates.To);

        if (!from || !to) {
            setError('Please fill in all Year/Month/Day fields for both From and To.');
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const [drinkTopping, edible, nonedible] = await Promise.all([
                getDrinksAndToppingsSalesReport({startDate: from, endDate: to}),
                getEdibleInvSalesReport({startDate: from, endDate: to}),
                getNonedibleInvSalesReport({startDate: from, endDate: to}),
            ]);
            setDrinkToppingReport(drinkTopping.data ?? drinkTopping ?? []);
            setEdibleReport(edible.data ?? edible ?? []);
            setNonedibleReport(nonedible.data ?? nonedible ?? []);
        } catch (err) {
            console.error('Error fetching sales report:', err);
            setError('Failed to fetch sales report.');
        } finally {
            setLoading(false);
        }
    }, [dates]);

    const setConfig = (title, xLabel, yLabel) => ({
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
            legend: { display: false },
            title: { display: false, text: title },
        },
        scales: {
            x: {
                beginAtZero: true,
                ticks: { precision: 0, font: { size: 16 } },
                title: { display: true, text: xLabel, font: { size: 18, weight: '600' } },
            },
            y: {
                ticks: { autoSkip: false, font: { size: 16 } },
                title: { display: true, text: yLabel, font: { size: 18, weight: '600' } },
            },
        }
    });

    const buildChartData = (rows, label, field) => ({
        labels: rows.map(item => item.name),
        datasets: [
            {
                label,
                data: rows.map(item => Number(item[field])),
                backgroundColor: 'rgba(142, 54, 235, 0.2)',
                borderColor: 'rgb(136, 54, 235)',
                borderWidth: 1,
                barThickness: 18,
            },
        ],
    });

    const drinkToppingChartData = buildChartData(drinkToppingReport, 'Total Sales', 'sales_derived_from');
    const edibleChartData = buildChartData(edibleReport, 'Servings Used', 'servings_consumed');
    const nonedibleChartData = buildChartData(nonedibleReport, 'Total Used', 'total_used');
    // Give each bar ~32px of vertical space so the 16px labels and bars never get squeezed.
    const chartHeight = (rows) => Math.max(240, rows.length * 32 + 100);

    return (
        <div className="salesreport" role="main">
            <div className="salesreport-header">
                <h1 className="salesreport-title">Total Sales and Product Usage</h1>
                <Link to="/manager" className="salesreport-btn">
                    Back to Manager
                </Link>
                <div className="salesreport-filters">
                    <div className="salesreport-dates">
                        {dateRows.map((row) => (
                            <div key={row} className="salesreport-date-row">
                                <span className="salesreport-date-label">{row}</span>
                                {dateParts.map((part) => (
                                    <div key={part} className="salesreport-field">
                                        <input
                                            className="salesreport-field-input"
                                            type="text"
                                            placeholder={part}
                                            value={dates[row][part]}
                                            onChange={(e) => setDatePart(row, part, e.target.value)}
                                        />
                                        <img className="salesreport-field-line" src={activeIndicator} alt="" />
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                    <button type="button" className="salesreport-sort" onClick={handleSort} disabled={loading}>
                        {loading ? 'Loading…' : 'Sort'}
                    </button>
                </div>
                {error && <p style={{ color: 'crimson' }}>{error}</p>}
            </div>

            <div className="salesreport-panels">
                <div className="salesreport-row">
                    <p className="salesreport-label">Total Sales (Drinks and Toppings)</p>
                    <div className="salesreport-chart" style={{ height: chartHeight(drinkToppingReport) }}>
                        <Bar data={drinkToppingChartData} options={setConfig('Total Sales (Drinks and Toppings)', 'Total Sales ($)', 'Product')} />
                    </div>
                </div>

                <div className="salesreport-row">
                    <p className="salesreport-label">Edible Inventory Use</p>
                    <div className="salesreport-chart" style={{ height: chartHeight(edibleReport) }}>
                        <Bar data={edibleChartData} options={setConfig('Edible Inventory Use', 'Servings Used', 'Inventory Item')} />
                    </div>
                </div>

                <div className="salesreport-row">
                    <p className="salesreport-label">Non-Edible Inventory Use</p>
                    <div className="salesreport-chart" style={{ height: chartHeight(nonedibleReport) }}>
                        <Bar data={nonedibleChartData} options={setConfig('Non-Edible Inventory Use', 'Total Used', 'Inventory Item')} />
                    </div>
                </div>
            </div>
        </div>
    );
}
