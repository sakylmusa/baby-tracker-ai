import React, { useState, useEffect } from 'react';
import { Activity, ActivityType, DiaperType, FeedingType, FeedingActivity, SleepActivity, DiaperActivity } from '../types';
import { ICONS } from '../constants';

interface LoggerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddActivity: (activity: Omit<Activity, 'id'>) => void;
  onUpdateActivity: (activity: Activity) => void;
  activityToEdit: Activity | null;
}

type LogStep = 'selection' | ActivityType;

export const LoggerModal: React.FC<LoggerModalProps> = ({ isOpen, onClose, onAddActivity, onUpdateActivity, activityToEdit }) => {
  const isEditing = !!activityToEdit;
  
  const [step, setStep] = useState<LogStep>('selection');
  
  // Form states
  const [feedingType, setFeedingType] = useState<FeedingType>(FeedingType.FORMULA);
  const [amount, setAmount] = useState('');
  const [duration, setDuration] = useState('');
  const [diaperType, setDiaperType] = useState<DiaperType>(DiaperType.WET);
  const [sleepStart, setSleepStart] = useState('');
  const [sleepEnd, setSleepEnd] = useState('');

  const resetState = () => {
    setStep('selection');
    setFeedingType(FeedingType.FORMULA);
    setAmount('');
    setDuration('');
    setDiaperType(DiaperType.WET);
    setSleepStart('');
    setSleepEnd('');
  };
  
  const toLocalISOString = (isoString: string) => {
    const date = new Date(isoString);
    const tzOffset = new Date().getTimezoneOffset() * 60000;
    const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
    return localISOTime;
  };

  useEffect(() => {
    if (isOpen) {
      if (isEditing && activityToEdit) {
        setStep(activityToEdit.type);
        switch (activityToEdit.type) {
          case ActivityType.FEEDING:
            setFeedingType(activityToEdit.feedingType);
            setAmount(activityToEdit.amount?.toString() || '');
            setDuration(activityToEdit.duration?.toString() || '');
            break;
          case ActivityType.DIAPER:
            setDiaperType(activityToEdit.diaperType);
            break;
          case ActivityType.SLEEP:
            setSleepStart(toLocalISOString(activityToEdit.startTime));
            if (activityToEdit.endTime) {
                setSleepEnd(toLocalISOString(activityToEdit.endTime));
            }
            break;
        }
      } else {
        resetState();
      }
    }
  }, [isOpen, isEditing, activityToEdit]);
  
  const handleClose = () => {
    onClose();
  };

  const handleSaveFeeding = () => {
    if (isEditing && activityToEdit) {
      const updatedActivity: FeedingActivity = {
        ...(activityToEdit as FeedingActivity),
        feedingType,
        amount: feedingType === FeedingType.FORMULA ? Number(amount) : undefined,
        duration: feedingType === FeedingType.BREAST_MILK ? Number(duration) : undefined,
      };
      onUpdateActivity(updatedActivity);
    } else {
      const newFeedingActivity: Omit<FeedingActivity, 'id'> = {
        type: ActivityType.FEEDING,
        timestamp: new Date().toISOString(),
        feedingType,
        amount: feedingType === FeedingType.FORMULA ? Number(amount) : undefined,
        duration: feedingType === FeedingType.BREAST_MILK ? Number(duration) : undefined,
      };
      onAddActivity(newFeedingActivity);
    }
    handleClose();
  };
  
  const handleStartSleep = () => {
    const newSleepActivity: Omit<SleepActivity, 'id'> = {
      type: ActivityType.SLEEP,
      startTime: new Date().toISOString(),
    };
    onAddActivity(newSleepActivity);
    handleClose();
  };

  const handleSaveSleep = () => {
      if(isEditing && activityToEdit && sleepStart && sleepEnd) {
          const updatedActivity: SleepActivity = {
              ...(activityToEdit as SleepActivity),
              startTime: new Date(sleepStart).toISOString(),
              endTime: new Date(sleepEnd).toISOString(),
          };
          onUpdateActivity(updatedActivity);
          handleClose();
      }
  }
  
  const handleSaveDiaper = () => {
    if (isEditing && activityToEdit) {
        const updatedActivity: DiaperActivity = {
            ...(activityToEdit as DiaperActivity),
            diaperType,
        };
        onUpdateActivity(updatedActivity);
    } else {
        const newDiaperActivity: Omit<DiaperActivity, 'id'> = {
          type: ActivityType.DIAPER,
          timestamp: new Date().toISOString(),
          diaperType,
        };
        onAddActivity(newDiaperActivity);
    }
    handleClose();
  };


  if (!isOpen) return null;

  const renderForm = () => {
    switch(step) {
        case ActivityType.FEEDING:
            return (
                <div className="p-4 space-y-4">
                    <div className="flex gap-2">
                        <button onClick={() => setFeedingType(FeedingType.FORMULA)} className={`w-full p-2 rounded-lg ${feedingType === FeedingType.FORMULA ? 'bg-brand-primary text-white' : 'bg-gray-200'}`}>Formula</button>
                        <button onClick={() => setFeedingType(FeedingType.BREAST_MILK)} className={`w-full p-2 rounded-lg ${feedingType === FeedingType.BREAST_MILK ? 'bg-brand-primary text-white' : 'bg-gray-200'}`}>Breast Milk</button>
                    </div>
                    {feedingType === FeedingType.FORMULA ? (
                        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (ml)" className="w-full p-2 border rounded-lg"/>
                    ) : (
                         <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Duration (minutes)" className="w-full p-2 border rounded-lg"/>
                    )}
                    <button onClick={handleSaveFeeding} className="w-full bg-brand-primary text-white font-bold p-3 rounded-lg">{isEditing ? 'Update' : 'Save'} Feed</button>
                </div>
            );
        case ActivityType.SLEEP:
             return (
                 <div className="p-4 space-y-4">
                     <div className="space-y-2">
                        <label htmlFor="sleepStart" className="block text-sm font-medium text-brand-subtle">Start Time</label>
                        <input type="datetime-local" id="sleepStart" value={sleepStart} onChange={(e) => setSleepStart(e.target.value)} className="w-full p-2 border rounded-lg"/>
                     </div>
                     <div className="space-y-2">
                        <label htmlFor="sleepEnd" className="block text-sm font-medium text-brand-subtle">End Time</label>
                        <input type="datetime-local" id="sleepEnd" value={sleepEnd} onChange={(e) => setSleepEnd(e.target.value)} className="w-full p-2 border rounded-lg"/>
                     </div>
                    <button onClick={handleSaveSleep} disabled={!sleepStart || !sleepEnd} className="w-full bg-brand-primary text-white font-bold p-3 rounded-lg disabled:bg-gray-400">Update Sleep</button>
                </div>
            );
        case ActivityType.DIAPER:
            return (
                <div className="p-4 space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                        <button onClick={() => setDiaperType(DiaperType.WET)} className={`p-2 rounded-lg ${diaperType === DiaperType.WET ? 'bg-brand-primary text-white' : 'bg-gray-200'}`}>Wet</button>
                        <button onClick={() => setDiaperType(DiaperType.DIRTY)} className={`p-2 rounded-lg ${diaperType === DiaperType.DIRTY ? 'bg-brand-primary text-white' : 'bg-gray-200'}`}>Dirty</button>
                        <button onClick={() => setDiaperType(DiaperType.BOTH)} className={`p-2 rounded-lg ${diaperType === DiaperType.BOTH ? 'bg-brand-primary text-white' : 'bg-gray-200'}`}>Both</button>
                    </div>
                    <button onClick={handleSaveDiaper} className="w-full bg-brand-primary text-white font-bold p-3 rounded-lg">{isEditing ? 'Update' : 'Save'} Diaper</button>
                </div>
            )
        default:
            return null;
    }
  }

  const getTitle = () => {
      if (isEditing) {
          if (!activityToEdit) return "Edit Activity";
          const type = activityToEdit.type.charAt(0) + activityToEdit.type.slice(1).toLowerCase();
          return `Edit ${type}`;
      }
      return "Log Activity";
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-11/12 max-w-sm m-4">
        <div className="flex justify-between items-center p-4 border-b">
           <div className="w-16">
            {!isEditing && step !== 'selection' && (
                <button onClick={() => setStep('selection')} className="text-brand-subtle p-2 -ml-2">
                    &larr; Back
                </button>
            )}
           </div>
          <h2 className="font-bold text-brand-text text-center">{getTitle()}</h2>
          <div className="w-16 flex justify-end">
            <button onClick={handleClose} className="text-brand-subtle p-2 -mr-2">{ICONS.CLOSE}</button>
          </div>
        </div>
        
        {step === 'selection' && !isEditing ? (
             <div className="p-6 grid grid-cols-1 gap-4">
                 <button onClick={() => setStep(ActivityType.FEEDING)} className="flex items-center space-x-4 p-4 rounded-lg bg-sky-100 text-sky-700 font-bold">
                    {ICONS.FEEDING} <span>Log Feeding</span>
                 </button>
                 <button onClick={handleStartSleep} className="flex items-center space-x-4 p-4 rounded-lg bg-indigo-100 text-indigo-700 font-bold">
                    {ICONS.SLEEP} <span>Start Sleep</span>
                 </button>
                 <button onClick={() => setStep(ActivityType.DIAPER)} className="flex items-center space-x-4 p-4 rounded-lg bg-amber-100 text-amber-700 font-bold">
                    {ICONS.DIAPER} <span>Log Diaper</span>
                 </button>
             </div>
        ) : renderForm()}

      </div>
    </div>
  );
};