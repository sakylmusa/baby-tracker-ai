import React, { useState, useEffect, useCallback } from 'react';
import { Activity, View } from './types';
import { Header } from './components/Header';
import { ActivityList } from './components/ActivityList';
import { Stats } from './components/Stats';
import { Summary } from './components/Summary';
import { BottomNav } from './components/BottomNav';
import { LoggerModal } from './components/LoggerModal';
import { ICONS } from './constants';

const App: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activeView, setActiveView] = useState<View>('log');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activityToEdit, setActivityToEdit] = useState<Activity | null>(null);

  useEffect(() => {
    try {
      const storedActivities = localStorage.getItem('babyTrackerActivities');
      if (storedActivities) {
        setActivities(JSON.parse(storedActivities));
      }
    } catch (error) {
      console.error("Failed to load activities from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      // Sort before saving to ensure consistency
      const sortedActivities = [...activities].sort((a, b) => {
          const dateA = new Date(a.type === 'SLEEP' ? a.startTime : a.id).getTime();
          const dateB = new Date(b.type === 'SLEEP' ? b.startTime : b.id).getTime();
          return dateB - dateA;
      });
      localStorage.setItem('babyTrackerActivities', JSON.stringify(sortedActivities));
    } catch (error) {
      console.error("Failed to save activities to localStorage", error);
    }
  }, [activities]);

  const addActivity = useCallback((activityData: Omit<Activity, 'id'>) => {
    const newActivity = { ...activityData, id: new Date().toISOString() } as Activity;
    setActivities(prev => [newActivity, ...prev]);
  }, []);
  
  const updateActivity = useCallback((updatedActivity: Activity) => {
    setActivities(prev => prev.map(a => (a.id === updatedActivity.id ? updatedActivity : a)));
  }, []);

  const handleStartEdit = useCallback((activityId: string) => {
    const activity = activities.find(a => a.id === activityId);
    if (activity) {
        setActivityToEdit(activity);
        setIsModalOpen(true);
    }
  }, [activities]);

  const handleCloseModal = () => {
      setIsModalOpen(false);
      setActivityToEdit(null);
  }

  const renderView = () => {
    switch (activeView) {
      case 'log':
        return <ActivityList activities={activities} onUpdateActivity={updateActivity} onEditActivity={handleStartEdit} />;
      case 'stats':
        return <Stats activities={activities} />;
      case 'summary':
        return <Summary activities={activities} />;
      default:
        return <ActivityList activities={activities} onUpdateActivity={updateActivity} onEditActivity={handleStartEdit} />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-brand-bg font-sans text-brand-text relative pb-24">
      <Header />
      <main>
        {renderView()}
      </main>

      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-20 right-5 bg-brand-secondary text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center z-20 transform hover:scale-110 transition-transform"
        aria-label="Add new activity"
      >
        {ICONS.PLUS}
      </button>

      <BottomNav activeView={activeView} onNavigate={setActiveView} />

      <LoggerModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        onAddActivity={addActivity} 
        onUpdateActivity={updateActivity}
        activityToEdit={activityToEdit}
      />
    </div>
  );
};

export default App;