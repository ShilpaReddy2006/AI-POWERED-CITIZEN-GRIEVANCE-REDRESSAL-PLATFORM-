import {createContext,useContext,useEffect,useState} from 'react'
import api from './api'
const Ctx=createContext(null)
export function AuthProvider({children}) {
 const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('user'))}catch{return null}})
 const [loading,setLoading]=useState(true)
 useEffect(()=>{const token=localStorage.getItem('token');if(token){api.get('/auth/me').then(r=>{setUser(r.data);localStorage.setItem('user',JSON.stringify(r.data))}).catch(()=>{localStorage.clear();setUser(null)}).finally(()=>setLoading(false))}else setLoading(false)},[])
 const login=async(email,password)=>{const {data}=await api.post('/auth/login',{email,password});localStorage.setItem('token',data.token);const me={id:data.id,fullName:data.fullName,email:data.email,role:data.role};localStorage.setItem('user',JSON.stringify(me));setUser(me)}
 const register=async(fullName,email,password)=>{await api.post('/auth/register',{fullName,email,password});await login(email,password)}
 const logout=()=>{localStorage.removeItem('token');localStorage.removeItem('user');setUser(null)}
 return <Ctx.Provider value={{user,loading,login,register,logout}}>{children}</Ctx.Provider>
}
export const useAuth=()=>useContext(Ctx)
