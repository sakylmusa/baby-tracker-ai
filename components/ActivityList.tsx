import React from 'react';
import { Activity } from '../types';
import { ActivityItem } from './ActivityItem';

interface ActivityListProps {
  activities: Activity[];
  onUpdateActivity: (activity: Activity) => void;
  onEditActivity: (activityId: string) => void;
}

export const ActivityList: React.FC<ActivityListProps> = ({ activities, onUpdateActivity, onEditActivity }) => {
  if (activities.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <h2 className="text-lg font-semibold text-brand-text">No activities yet!</h2>
        <p className="text-brand-subtle mt-2">Tap the '+' button to log your baby's first activity.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4">
      {activities.map(activity => (
        <ActivityItem key={activity.id} activity={activity} onUpdateActivity={onUpdateActivity} onEditActivity={onEditActivity}/>
      ))}
    </div>
  );
};