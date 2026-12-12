import './XReport.css';
import { Link } from 'react-router-dom';
import { useState, useEffect} from 'react';
import {Chart, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend} from 'chart.js';
import { Bar } from 'react-chartjs-2';

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function XReport() {
  const [XReport, setXReport] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReport() {
    // Fetch data from the Express backend
    try{
      const response = await fetch('/api/managerXReport/xreport');  
      const data = await response.json();
      setXReport(data);
      } 
      catch (error) {
        console.error('Error fetching item data:', error);
      } 
      finally {
        setLoading(false);
      }
    }
    fetchReport();
  }, []);

  const chartData = {
    labels: XReport.map(report =>
      new Date(report.sales_hour).toLocaleTimeString('en-US', {
        timeZone: 'America/Chicago',
        hour: 'numeric',
      })
    ),
    datasets:[
      {label: 'Orders Completed', data: (XReport.map(report => (report.completed))), backgroundColor: 'rgba(54, 162, 235, 0.2)', borderColor: 'rgba(54, 162, 235, 1)', borderWidth: 1},
      {label: 'Orders Voided', data: (XReport.map(report => (report.void))), backgroundColor: 'rgba(255, 99, 132, 0.2)', borderColor: 'rgba(255, 99, 132, 1)', borderWidth: 1},
      {label: 'Orders Discarded', data: (XReport.map(report => (report.discard))), backgroundColor: 'rgba(153, 102, 255, 0.2)', borderColor: 'rgba(153, 102, 255, 1)', borderWidth: 1},
    ],
  }

  const chartConfig = {
    responsive: true,
    indexAxis: 'y',
    plugins: {
      legend: { position: 'top' }
    },
    scales: {
            x: {
                beginAtZero: true,
                ticks: { precision: 0, font: { size: 16 } },
                title: { display: true, text: 'Count', font: { size: 18, weight: '600' } },
            },
            y: {
                ticks: { autoSkip: false, font: { size: 16 } },
                title: { display: true, text: 'Sales Hour', font: { size: 18, weight: '600' } },
            },
        }
  }

  const today = new Date().toLocaleDateString();
  return (
    <div className="xreport" role="main">
      <div className="xreport-header">
        <h1 className="xreport-title">X-Report for {today}</h1>
        {/* <div className="xreport-box" /> */}
        <Link to="/manager" className="xreport-btn">
          Back to Manager
        </Link>
      </div>
      <div className="xreport-panel">
            {loading ? (
            <tr><td colSpan="4">Loading...</td></tr>) :
            <Bar data = {chartData} options = {chartConfig}></Bar>}
      </div>
    </div>
  );
}
