import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PinterestProvider } from './context/PinterestContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { SearchPage } from './pages/SearchPage';
import { CreatePinPage } from './pages/CreatePinPage';
import { MyBoardsPage } from './pages/MyBoardsPage';
import { SavedPinsPage } from './pages/SavedPinsPage';
import { PinDetailPage } from './pages/PinDetailPage';
import { CommunityPage } from './pages/CommunityPage';
import { TrendingPage } from './pages/TrendingPage';
import { ProfilePage } from './pages/ProfilePage';
import { DSALabPage } from './pages/DSALabPage';
import { AboutProjectPage } from './pages/AboutProjectPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <PinterestProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/create" element={<CreatePinPage />} />
            <Route path="/boards" element={<MyBoardsPage />} />
            <Route path="/saved" element={<SavedPinsPage />} />
            <Route path="/pin/:pinId" element={<PinDetailPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/trending" element={<TrendingPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/dsa-lab" element={<DSALabPage />} />
            <Route path="/about" element={<AboutProjectPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </PinterestProvider>
  );
}
