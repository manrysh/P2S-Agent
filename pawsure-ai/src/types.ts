/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CatProfile {
  id: string;
  name: string;
  breed: string;
  age: number;
  foodInstructions: string;
  litterHabits: string;
  medicalNeeds: string;
  personality: string;
  photoUrl: string; // pre-populated or user selected
  emergencyContact: string;
  vetInfo: string;
}

export interface Activity {
  type: 'Feeding' | 'Water Refill' | 'Playtime' | 'Litter Cleared' | 'Medication' | 'Check-in' | 'Check-out' | 'Other';
  time: string;
  note: string;
  photoUrl?: string;
}

export interface SitterLog {
  bookingId: string;
  checkInTime?: string;
  checkOutTime?: string;
  activities: Activity[];
  photoUrls: string[];
  notes: string;
}

export interface Booking {
  id: string;
  catIds: string[];
  dates: string; // e.g. "2026-06-28" or "2026-06-28 to 2026-06-30"
  startTime: string; // e.g. "14:00"
  duration: number; // in hours, e.g. 1
  status: 'pending' | 'assigned' | 'checked_in' | 'completed';
  price: number;
  sitterName?: string;
  reportText?: string;
}

export interface ChatMessage {
  id: string;
  bookingId: string;
  sender: 'parent' | 'sitter';
  text: string;
  timestamp: string;
}
