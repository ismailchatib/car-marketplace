import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import { io } from 'socket.io-client';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const socket = io(API);

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [cars, setCars] = useState([]);
  const [offers, setOffers] = useState([]);
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name:'', email:'', password:'' });
  const [carForm, setCarForm] = useState({ title:'', brand:'', model:'', year:2020, price:10000, mileage:0, description:'' });
  const [offerForm, setOfferForm] = useState({ car:'', amount:1000, message:'' });

  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
  const loadCars = async () => setCars((await axios.get(`${API}/api/cars`)).data);
  const loadOffers = async () => { if(token) setOffers((await axios.get(`${API}/api/offers`, { headers: authHeader })).data); };

  useEffect(() => {
    loadCars(); loadOffers();
    socket.on('notification:new', data => setNotice(data.message));
    socket.on('car:created', car => setCars(prev => [car, ...prev]));
    socket.on('car:updated', car => setCars(prev => prev.map(c => c._id === car._id ? car : c)));
    socket.on('car:deleted', data => setCars(prev => prev.filter(c => c._id !== data.id)));
    socket.on('offer:created', offer => setOffers(prev => [offer, ...prev]));
    return () => socket.removeAllListeners();
  }, [token]);

  async function signup() {
    const res = await axios.post(`${API}/api/auth/signup`, form);
    localStorage.setItem('token', res.data.token); localStorage.setItem('user', JSON.stringify(res.data.user));
    setToken(res.data.token); setUser(res.data.user);
  }
  async function login() {
    const res = await axios.post(`${API}/api/auth/login`, { email: form.email, password: form.password });
    localStorage.setItem('token', res.data.token); localStorage.setItem('user', JSON.stringify(res.data.user));
    setToken(res.data.token); setUser(res.data.user);
  }
  function logout(){ localStorage.clear(); setToken(''); setUser(null); setOffers([]); }
  async function addCar(e){ e.preventDefault(); await axios.post(`${API}/api/cars`, carForm, { headers: authHeader }); setCarForm({ title:'', brand:'', model:'', year:2020, price:10000, mileage:0, description:'' }); }
  async function deleteCar(id){ await axios.delete(`${API}/api/cars/${id}`, { headers: authHeader }); }
  async function makeOffer(e){ e.preventDefault(); await axios.post(`${API}/api/offers`, offerForm, { headers: authHeader }); setOfferForm({ car:'', amount:1000, message:'' }); }

  return <div className="container">
    <h1>AutoMarket</h1>
    <p>Marketplace de voitures avec authentification, CRUD et temps reel.</p>
    {notice && <div className="notice">🔔 {notice}</div>}

    {!user ? <section className="card"><h2>Connexion / Inscription</h2>
      <input placeholder="Nom" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
      <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <input placeholder="Mot de passe" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      <button onClick={signup}>S'inscrire</button><button onClick={login}>Se connecter</button>
    </section> : <section className="card"><h2>Bienvenue {user.name}</h2><button onClick={logout}>Deconnexion</button></section>}

    {user && <section className="card"><h2>Ajouter une voiture</h2><form onSubmit={addCar} className="grid">
      {['title','brand','model','year','price','mileage','description'].map(k => <input key={k} placeholder={k} value={carForm[k]} onChange={e=>setCarForm({...carForm,[k]:e.target.value})}/>) }
      <button>Ajouter</button></form></section>}

    <section><h2>Voitures disponibles</h2><div className="cars">{cars.map(car => <div className="card" key={car._id}>
      <h3>{car.title}</h3><p>{car.brand} {car.model} - {car.year}</p><p>{car.mileage} km</p><h3>{car.price}$</h3><p>{car.description}</p><small>Vendeur: {car.owner?.name}</small>
      {user && <><button onClick={()=>setOfferForm({...offerForm, car: car._id})}>Choisir pour offre</button><button onClick={()=>deleteCar(car._id)}>Supprimer si c'est ma voiture</button></>}
    </div>)}</div></section>

    {user && <section className="card"><h2>Faire une offre</h2><form onSubmit={makeOffer} className="grid">
      <select value={offerForm.car} onChange={e=>setOfferForm({...offerForm,car:e.target.value})}><option value="">Choisir voiture</option>{cars.map(c=><option key={c._id} value={c._id}>{c.title}</option>)}</select>
      <input placeholder="Montant" value={offerForm.amount} onChange={e=>setOfferForm({...offerForm,amount:e.target.value})}/>
      <input placeholder="Message" value={offerForm.message} onChange={e=>setOfferForm({...offerForm,message:e.target.value})}/>
      <button>Envoyer offre</button></form>
      <h3>Mes offres</h3>{offers.map(o=><p key={o._id}>{o.car?.title}: {o.amount}$ - {o.status}</p>)}
    </section>}
  </div>
}

createRoot(document.getElementById('root')).render(<App />);
