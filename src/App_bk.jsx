import './index.css'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { LoginForm } from './components/login-form'
import { Navigate, Route, Routes } from 'react-router-dom'
import { SignUpForm } from './components/sign-up-form'
import { supabase } from './lib/supabase'


export default function App() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => {
            setSession(data.session);
            setLoading(false);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);
    if (!session) {
        return (
            <>
                <Routes>
                    <Route path='/login' element={<LoginForm />} />
                    <Route path='/sign-up' element={<SignUpForm />} />
                    <Route path='/*' element={<Navigate to="/login" replace />} />
                </Routes>
            </>
        );
    }
}