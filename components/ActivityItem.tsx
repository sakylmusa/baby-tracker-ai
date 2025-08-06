import React from 'react';
import { Activity, ActivityType } from '../types';
import { ICONS } from '../constants';

interface ActivityItemProps {
  activity: Activity;
  onUpdateActivity: (activity: Activity) => void;
  onEditActivity: (activityId: string) => void;
}

const formatTime = (dateString: string) => new Date(dateString).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const calculateDuration = (start: string, end: string): string => {
  const durationMs = new Date(end).getTime() - new Date(start).getTime();
  const hours = Math.floor(durationMs / (1000 * 60 * 60));
  const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
  let durationStr = '';
  if (hours > 0) durationStr += `${hours}h `;
  if (minutes > 0 || hours === 0) durationStr += `${minutes}m`;
  return durationStr.trim();
};

export const ActivityItem: React.FC<ActivityItemProps> = ({ activity, onUpdateActivity, onEditActivity }) => {
  const renderContent = () => {
    switch (activity.type) {
      case ActivityType.FEEDING:
        return (
          <div>
            <p className="font-semibold text-brand-text">{activity.feedingType}</p>
            <p className="text-sm text-brand-subtle">
              {activity.amount ? `${activity.amount} ml` : `${activity.duration} mins`}
            </p>
          </div>
        );
      case ActivityType.SLEEP:
        if (!activity.endTime) {
          return (
            <div className="flex justify-between items-center w-full">
              <div>
                <p className="font-semibold text-brand-text">Sleeping...</p>
                <p className="text-sm text-brand-subtle">Started at {formatTime(activity.startTime)}</p>
              </div>
              <button
                onClick={() => onUpdateActivity({ ...activity, endTime: new Date().toISOString() })}
                className="bg-brand-secondary text-white font-bold py-2 px-4 rounded-full text-sm"
              >
                Wake Up
              </button>
            </div>
          );
        }
        return (
          <div>
            <p className="font-semibold text-brand-text">Slept for {calculateDuration(activity.startTime, activity.endTime)}</p>
            <p className="text-sm text-brand-subtle">
              {formatTime(activity.startTime)} - {formatTime(activity.endTime)}
            </p>
          </div>
        );
      case ActivityType.DIAPER:
        return (
          <div>
            <p className="font-semibold text-brand-text">Diaper Change</p>
            <p className="text-sm text-brand-subtle">{activity.diaperType}</p>
          </div>
        );
      default:
        return null;
    }
  };

  const getIconColor = () => {
    switch (activity.type) {
        case ActivityType.FEEDING: return 'text-sky-500 bg-sky-100';
        case ActivityType.SLEEP: return 'text-indigo-500 bg-indigo-100';
        case ActivityType.DIAPER: return 'text-amber-500 bg-amber-100';
        default: return 'text-gray-500 bg-gray-100';
    }
  }

  const isOngoingSleep = activity.type === ActivityType.SLEEP && !activity.endTime;

  return (
    <div className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow-sm">
      <div className={`flex-shrink-0 h-12 w-12 rounded-full flex items-center justify-center ${getIconColor()}`}>
        {ICONS[activity.type]}
      </div>
      <div className="flex-grow">
        {renderContent()}
      </div>
      <div className="text-sm text-brand-subtle self-start flex flex-col items-end space-y-1 text-right">
        <span>
          {formatTime(activity.type === 'SLEEP' ? activity.startTime : activity.timestamp)}
        </span>
        <button 
          onClick={() => onEditActivity(activity.id)} 
          className="p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-brand-primary disabled:opacity-30 disabled:cursor-not-allowed" 
          aria-label="Edit activity"
          disabled={isOngoingSleep}
        >
          {ICONS.PENCIL}
        </button>
      </div>
    </div>
  );
};