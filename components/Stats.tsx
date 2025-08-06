
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, ActivityType, SleepActivity } from '../types';

interface StatsProps {
  activities: Activity[];
}

const processSleepData = (activities: Activity[]) => {
  const sleepActivities = activities.filter(
    (a): a is SleepActivity => a.type === ActivityType.SLEEP && !!a.endTime
  );

  const dataByDate: { [key: string]: number } = {};

  sleepActivities.forEach(a => {
    const date = new Date(a.startTime).toLocaleDateString('en-CA'); // YYYY-MM-DD format
    const duration = (new Date(a.endTime!).getTime() - new Date(a.startTime).getTime()) / (1000 * 60 * 60); // in hours
    dataByDate[date] = (dataByDate[date] || 0) + duration;
  });

  return Object.keys(dataByDate)
    .map(date => ({
      name: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      hours: parseFloat(dataByDate[date].toFixed(1)),
    }))
    .sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime())
    .slice(-7); // Last 7 days
};

const processFeedingData = (activities: Activity[]) => {
    const feedingActivities = activities.filter(a => a.type === ActivityType.FEEDING && a.amount);

    const dataByDate: { [key: string]: number } = {};

    feedingActivities.forEach(a => {
        if(a.type === ActivityType.FEEDING && a.amount) {
            const date = new Date(a.timestamp).toLocaleDateString('en-CA');
            dataByDate[date] = (dataByDate[date] || 0) + a.amount;
        }
    });

    return Object.keys(dataByDate)
        .map(date => ({
            name: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            ml: dataByDate[date],
        }))
        .sort((a,b) => new Date(a.name).getTime() - new Date(b.name).getTime())
        .slice(-7);
}


export const Stats: React.FC<StatsProps> = ({ activities }) => {
  const sleepData = processSleepData(activities);
  const feedingData = processFeedingData(activities);

  if (activities.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <h2 className="text-lg font-semibold text-brand-text">Not enough data for stats.</h2>
        <p className="text-brand-subtle mt-2">Log some activities to see charts and trends here.</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-8">
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <h3 className="font-bold text-brand-text mb-4">Total Sleep (Last 7 Days)</h3>
        {sleepData.length > 0 ? (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={sleepData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis unit="h" />
            <Tooltip />
            <Legend />
            <Bar dataKey="hours" fill="#6366F1" />
          </BarChart>
        </ResponsiveContainer>
        ) : <p className="text-brand-subtle text-sm">No completed sleep sessions logged yet.</p>}
      </div>
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <h3 className="font-bold text-brand-text mb-4">Total Feeding Volume (Last 7 Days)</h3>
        {feedingData.length > 0 ? (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={feedingData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis unit="ml" />
            <Tooltip />
            <Legend />
            <Bar dataKey="ml" fill="#EC4899" name="Formula" />
          </BarChart>
        </ResponsiveContainer>
         ) : <p className="text-brand-subtle text-sm">No formula feedings with volume logged yet.</p>}
      </div>
    </div>
  );
};
