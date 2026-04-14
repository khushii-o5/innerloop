import 'react-native-get-random-values';
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  userId: string | null;
  username: string | null;
  groupId: string | null; // This will map to Supabase groups.id, but we'll store the code/id combo
  groupCode: string | null;
  isLoading: boolean;
  login: (name: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  userId: null,
  username: null,
  groupId: null,
  groupCode: null,
  isLoading: true,
  login: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [groupCode, setGroupCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const storedUid = await AsyncStorage.getItem('userId');
        const storedName = await AsyncStorage.getItem('username');
        const storedGroupId = await AsyncStorage.getItem('groupId');
        const storedGroupCode = await AsyncStorage.getItem('groupCode');

        if (storedUid) setUserId(storedUid);
        if (storedName) setUsername(storedName);
        if (storedGroupId) setGroupId(storedGroupId);
        if (storedGroupCode) setGroupCode(storedGroupCode);
      } catch (e) {
        console.error('Failed to load auth data', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const login = async (name: string, code: string) => {
    try {
      setIsLoading(true);
      
      // 1. Get or create UUID
      let uid = await AsyncStorage.getItem('userId');
      if (!uid) {
        uid = uuidv4();
        await AsyncStorage.setItem('userId', uid);
      }
      
      // 2. Resolve Group
      let resolvedGroupId = null;
      let targetCode = code.trim().toUpperCase();
      
      // Check if group exists
      const { data: existingGroup } = await supabase
        .from('groups')
        .select('id')
        .eq('join_code', targetCode)
        .single();
        
      if (existingGroup) {
        resolvedGroupId = existingGroup.id;
      } else {
        // Create new group
        resolvedGroupId = uuidv4();
        const { error: groupErr } = await supabase.from('groups').insert({
          id: resolvedGroupId,
          join_code: targetCode,
          current_week: 1,
          crossword_status: 'COLLECTING'
        });
        if (groupErr) throw groupErr;
      }

      // 3. Upsert User
      const { error: userErr } = await supabase.from('users').upsert({
        id: uid,
        username: name,
        current_group_id: resolvedGroupId
      });
      if (userErr) throw userErr;

      // 4. Save to Local
      setUserId(uid);
      setUsername(name);
      setGroupId(resolvedGroupId);
      setGroupCode(targetCode);

      await AsyncStorage.setItem('username', name);
      await AsyncStorage.setItem('groupId', resolvedGroupId);
      await AsyncStorage.setItem('groupCode', targetCode);
      
    } catch (e) {
      console.error('Login failed:', e);
      alert('Could not join group. Check connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.multiRemove(['userId', 'username', 'groupId', 'groupCode']);
      setUserId(null);
      setUsername(null);
      setGroupId(null);
      setGroupCode(null);
    } catch (e) {
      console.error('Failed to clear auth data', e);
    }
  };

  return (
    <AuthContext.Provider value={{ userId, username, groupId, groupCode, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
