import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowRight, CalendarDays, Check, ChevronLeft, Clock, Download, Home, ListChecks, MapPin, Plane, RefreshCw, Smile, Ticket, TrainFront, ExternalLink, FileText } from 'lucide-react';
import raw from './data/travel.json';
import rawPhotos from './data/photos.json';
import rawVisa from './data/visa.json';
import type { CityId, Day, Kind, Photo, Place, TravelData, VisaData } from './data/types';
import { palette, Scene } from './components/Art';
import { dayFor, daysUntil, hasOptions, mapLinks, pictured, shortDate, visibleActs, type Option } from './services/trip';
import { readLocal, writeLocal } from './services/storage';
import { applyUpdate, checkForUpdate, startOffline, subscribeOffline, type OfflineState } from './services/offline';

const data = raw as TravelData;
const visa = rawVisa as VisaData;
const photos = rawPhotos as Record<string, Photo>;
const pdf = `${import.meta.env.BASE_URL}spain-2027-guide.pdf`;
const kinds: Record<Kind, string> = { sight: '景点', museum: '美术馆', park: '公园和海', walk: '街区', show: '演出', food: '美食', trip: '一日游' };
const nav = [{ id: 'home', label: '首页', href: '#/', icon: Home }, { id: 'day', label: '行程', href: '#/day', icon: CalendarDays }, { id: 'places', label: '景点', href: '#/places', icon: MapPin }, { id: 'prep', label: '准备', href: '#/prep', icon: ListChecks }];
const tone = (city: CityId | 'air') => ({ '--c': palette[city].main, '--sky': palette[city].sky, '--soft': palette[city].soft }) as CSSProperties;
const cityName = (id: CityId | 'air') => data.cities.find(c => c.id === id)?.name ?? '路上';
const placeOf = (id?: string) => data.places.find(p => p.id === id);

function Picture({ id, eager }: { id: string; eager?: boolean }) {
  const p = photos[id];
  return <img className="photo" src={`${import.meta.env.BASE_URL}images/places/${id}.jpg`} alt={p.alt} width={p.w} height={p.h} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

function useRoute() {
  const [route, setRoute] = useState(location.hash.slice(1) || '/');
  useEffect(() => {
    const change = () => { setRoute(location.hash.slice(1) || '/'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  return route.split('/').slice(1);
}
function MapButtons({ query }: { query: string }) {
  const links = mapLinks(query);
  return <div className="buttons"><a className="btn" href={links.google} target="_blank" rel="noreferrer"><MapPin size={16} />Google 地图</a><a className="btn ghost" href={links.apple} target="_blank" rel="noreferrer">Apple 地图</a></div>;
}

function HomePage() {
  const left = daysUntil(data.days[0].date);
  const over = daysUntil(data.days.at(-1)!.date) < 0;
  return <>
    <section className="hero">
      <div className="hero-copy"><p className="hero-date">{data.dates}</p><h1>西班牙<br />三城之春</h1><p>两家人，九个晚上。先在马德里看名画、划船，再到塞维利亚看弗拉明戈，最后把高迪留给巴塞罗那。</p>{left > 0 ? <p className="count"><strong>{left}</strong> 天后出发</p> : !over && <a className="btn light" href="#/day">看今天的安排 <ArrowRight size={17} /></a>}</div>
      <div className="arcade">{data.cities.map(c => <a key={c.id} href={`#/places/${c.id}`} style={tone(c.id)}><span className="arch"><Scene city={c.id} /></span><strong>{c.name}</strong><span>{c.nights} 晚<br />{c.range}</span></a>)}</div>
    </section>
    <section className="wrap block"><div className="head"><h2>十一天怎么走</h2><a href="#/day">看每天详情 <ArrowRight size={16} /></a></div>
      <ol className="strip">{data.days.map(d => <li key={d.date} style={tone(d.city)}><a href={`#/day/${d.date}`}><span className="strip-date"><b>{shortDate(d.date)}</b>{d.weekday}</span><span className="strip-text"><strong>{d.title}</strong><small>{d.line}</small></span><span className="strip-city">{cityName(d.city)}</span></a></li>)}</ol>
    </section>
    <section className="wrap block"><h2>三座城，三种味道</h2><div className="cities">{data.cities.map(c => <article key={c.id} style={tone(c.id)}><div className="city-top"><h3>{c.name}</h3><span lang="es">{c.native}</span></div><p>{c.line}</p><ul>{data.places.filter(p => p.city === c.id && p.tier === 1).map(p => <li key={p.id}><a href={`#/place/${p.id}`}>{p.name}</a></li>)}</ul><dl><dt>吃什么</dt><dd>{c.eat.join('、')}</dd><dt>气温</dt><dd>{c.temp}</dd></dl></article>)}</div></section>
  </>;
}

function DayPage({ day }: { day: Day }) {
  const [option, setOption] = useState<Option>(() => readLocal<Option>('last-day', 'A'));
  const choose = (o: Option) => { setOption(o); writeLocal('last-day', o); };
  useEffect(() => { const el = document.querySelector<HTMLElement>('.days [aria-current]'); if (el?.parentElement) el.parentElement.scrollLeft = el.offsetLeft - el.parentElement.offsetLeft - (el.parentElement.clientWidth - el.clientWidth) / 2; }, [day]);
  const shown = pictured(data.days, day, option);
  const index = data.days.indexOf(day);
  const next = data.days[index + 1];
  return <div style={tone(day.city)}>
    <nav className="days wrap" aria-label="选择日期">{data.days.map(d => <a key={d.date} style={tone(d.city)} href={`#/day/${d.date}`} aria-current={d === day ? 'date' : undefined}><b>{shortDate(d.date)}</b><span>{d.weekday}</span></a>)}</nav>
    <header className="day-head wrap"><div><p className="where">{cityName(day.city)}，第 {index + 1} 天</p><h1>{day.title}</h1><p>{day.line}</p></div><span className="arch"><Scene city={day.city} /></span></header>
    <div className="wrap narrow">
      {hasOptions(day) && <div className="choice" role="group" aria-label="选择这一天的玩法"><button aria-pressed={option === 'A'} onClick={() => choose('A')}><strong>留在巴塞罗那</strong><span>桂尔公园、市场、海边</span></button><button aria-pressed={option === 'B'} onClick={() => choose('B')}><strong>去小镇赫罗纳</strong><span>城墙、老街、河边</span></button></div>}
      <ol className="acts">{visibleActs(day, option).map(a => { const p = placeOf(a.place); return <li key={a.id}><time>{a.time}</time><div>{p && shown.has(a.id) && <a className="act-photo" href={`#/place/${p.id}`} tabIndex={-1} aria-hidden="true"><Picture id={p.id} /></a>}<h3>{a.title}</h3><p>{a.desc}</p>{a.notes.map(n => <p className="note" key={n}>{n}</p>)}<div className="act-foot">{a.book && <span className="tag"><Ticket size={14} />要提前订</span>}{p && <a href={`#/place/${p.id}`} aria-label={`${p.name}的介绍`}>看介绍和地图 <ArrowRight size={14} /></a>}</div></div></li>; })}</ol>
      {next && <a className="next" style={tone(next.city)} href={`#/day/${next.date}`}><span>明天 {shortDate(next.date)}</span><strong>{next.title}</strong><ArrowRight size={20} /></a>}
    </div>
  </div>;
}

function PlacesPage({ city }: { city?: string }) {
  const active = data.cities.find(c => c.id === city);
  const shown = active ? [active] : data.cities;
  return <div className="wrap page"><h1>去哪里玩</h1><p className="lead">每座城先看“一定要去”，时间多再加“有空再去”。</p>
    <nav className="tabs" aria-label="选择城市"><a href="#/places" aria-current={!active ? 'page' : undefined}>全部</a>{data.cities.map(c => <a key={c.id} style={tone(c.id)} href={`#/places/${c.id}`} aria-current={active === c ? 'page' : undefined}>{c.name}</a>)}</nav>
    {shown.map(c => <section key={c.id} style={tone(c.id)} className="city-places"><h2>{c.name}<span lang="es">{c.native}</span></h2>{([1, 2] as const).map(tier => <div key={tier}><h3>{tier === 1 ? '一定要去' : '有空再去'}</h3><div className="cards">{data.places.filter(p => p.city === c.id && p.tier === tier).map(p => <a key={p.id} href={`#/place/${p.id}`}><Picture id={p.id} /><span className="kind">{kinds[p.kind]}</span><strong>{p.name}</strong><p>{p.why}</p><span className="meta"><Clock size={14} />{p.duration}{p.book && <><Ticket size={14} />要提前订</>}</span></a>)}</div></div>)}</section>)}
  </div>;
}

function PlacePage({ place }: { place: Place }) {
  const photo = photos[place.id];
  const planned = data.days.filter(d => d.acts.some(a => a.place === place.id));
  return <article className="place" style={tone(place.city)}>
    <header><div className="wrap"><a className="back" href={`#/places/${place.city}`}><ChevronLeft size={18} />{cityName(place.city)}</a><h1>{place.name}</h1><p lang="es">{place.native}</p></div></header>
    <div className="wrap narrow">
      <figure><Picture id={place.id} eager /><figcaption>照片：<a href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a>，<a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a></figcaption></figure>
      <p className="why">{place.why}</p>{place.what && <p>{place.what}</p>}
      <p className="kids"><Smile size={22} /><span><strong>孩子玩什么</strong>{place.kids}</span></p>
      <dl className="facts"><dt>要多久</dt><dd>{place.duration}</dd><dt>时间</dt><dd>{place.hours}</dd><dt>票价</dt><dd>{place.price}</dd>{place.book && <><dt>订票</dt><dd>{place.book}</dd></>}{planned.length > 0 && <><dt>安排在</dt><dd>{planned.map(d => <a key={d.date} href={`#/day/${d.date}`}>{shortDate(d.date)} {d.weekday}</a>)}</dd></>}</dl>
      {place.tips.length > 0 && <><h2>去之前知道</h2><ul className="plain">{place.tips.map(t => <li key={t}>{t}</li>)}</ul></>}
      <MapButtons query={place.query} />
      <p className="links"><a className="official" href={place.about} target="_blank" rel="noreferrer">中文介绍（维基百科） <ExternalLink size={15} /></a>{place.url && <a className="official" href={place.url} target="_blank" rel="noreferrer">官网和订票 <ExternalLink size={15} /></a>}</p>
      <p className="fine">票价和时间会调整，订票时以官网为准。</p>
    </div></article>;
}

function PrepPage({ offline }: { offline: OfflineState }) {
  const [done, setDone] = useState<Record<string, boolean>>(() => readLocal('prep', {}));
  const toggle = (item: string) => { const nextDone = { ...done, [item]: !done[item] }; setDone(nextDone); writeLocal('prep', nextDone); };
  const all = data.prep.flatMap(g => g.items);
  const count = all.filter(i => done[i]).length;
  return <div className="wrap page"><h1>出发前要办的</h1><p className="lead">越靠上越急。勾选只保存在这台手机上。</p>
    <p className="progress"><span style={{ width: `${count / all.length * 100}%` }} /><b>{count} / {all.length} 件办好</b></p>
    <a className="visa-link" href="#/visa"><FileText size={26} /><span><strong>西班牙签证怎么办</strong><small>材料清单、约号办法和小红书经验</small></span><ArrowRight size={20} /></a>
    <div className="prep">{data.prep.map((g, i) => <section key={g.when} className={i === 0 ? 'urgent' : ''}><h2>{g.when}</h2>{g.items.map(item => <label key={item}><input type="checkbox" checked={!!done[item]} onChange={() => toggle(item)} /><i><Check size={15} strokeWidth={3} /></i><span>{item}</span></label>)}</section>)}</div>
    <h2 className="gap">城市之间怎么走</h2><ul className="moves">{data.moves.map(m => <li key={m.when}>{m.how === '高铁' ? <TrainFront size={22} /> : <Plane size={22} />}<div><strong>{m.route}</strong><span>{m.when}，{m.how}</span><small>{m.note}</small></div></li>)}</ul>
    <div className="two"><section><h2>到了以后</h2><ul className="plain">{data.tips.map(t => <li key={t}>{t}</li>)}</ul></section>
      <section><h2>随手查</h2><dl className="facts">{data.help.map(h => <div key={h.name} className="row"><dt>{h.name}</dt><dd>{h.value}</dd></div>)}</dl></section></div>
    <section className="save"><h2>存到手机里</h2><p>联网打开一次，等下面显示“已准备好离线使用”，没有网络也能看。用 Safari 打开，点“分享”，再点“添加到主屏幕”。</p><p role="status">{offline.message}</p><div className="buttons"><a className="btn light" href={pdf} download="Spain-2027-guide.pdf"><Download size={16} />下载 PDF</a><button className="btn outline" disabled={offline.busy} onClick={() => offline.waiting ? applyUpdate() : void checkForUpdate()}><RefreshCw size={16} />{offline.waiting ? '更新到新版本' : '检查更新'}</button></div></section>
    <details className="credits"><summary>照片作者和授权</summary><p>照片来自维基共享资源，已缩小和压缩，沿用原来的授权。</p><ul>{data.places.map(p => <li key={p.id}>{p.name}：<a href={photos[p.id].source} target="_blank" rel="noreferrer">{photos[p.id].author}</a>，<a href={photos[p.id].licenseUrl} target="_blank" rel="noreferrer">{photos[p.id].license}</a></li>)}</ul></details>
  </div>;
}

function VisaPage() {
  const [done, setDone] = useState<Record<string, boolean>>(() => readLocal('visa', {}));
  const toggle = (item: string) => { const nextDone = { ...done, [item]: !done[item] }; setDone(nextDone); writeLocal('visa', nextDone); };
  const count = visa.checklist.filter(i => done[i.name]).length;
  return <article className="wrap narrow page visa"><a className="back" href="#/prep"><ChevronLeft size={18} />准备</a><h1>西班牙签证怎么办</h1><p className="lead">{visa.lead}</p>
    <dl className="facts">{visa.facts.map(f => <div key={f.name} className="row"><dt>{f.name}</dt><dd>{f.value}</dd></div>)}</dl>
    <h2>{visa.checklistTitle}</h2><p className="lead">每人在自己的手机上勾选，只保存在那台手机上。</p>
    <p className="progress"><span style={{ width: `${count / visa.checklist.length * 100}%` }} /><b>{count} / {visa.checklist.length} 样备好</b></p>
    <div className="prep"><section>{visa.checklist.map(i => <label key={i.name}><input type="checkbox" checked={!!done[i.name]} onChange={() => toggle(i.name)} /><i><Check size={15} strokeWidth={3} /></i><span><b>{i.name}</b>{i.detail && <small>{i.detail}</small>}</span></label>)}</section></div>
    {visa.sections.map(s => <section key={s.title}><h2>{s.title}</h2><ul className="plain">{s.items.map(i => <li key={i}>{i}</li>)}</ul></section>)}
    <h2>{visa.lettersTitle}</h2><p className="lead">方括号里的内容照实改。</p>{visa.letters.map(l => <details key={l.title} className="letter"><summary>{l.title}</summary><p lang="en">{l.text}</p></details>)}
    <h2>{visa.officialTitle}</h2><ul className="refs">{visa.official.map(o => <li key={o.url}><a href={o.url} target="_blank" rel="noreferrer">{o.name}<ExternalLink size={16} /></a></li>)}</ul>
    <h2>{visa.postsTitle}</h2><p className="lead">{visa.postsNote}</p>{visa.posts.map(g => <section key={g.group}><h3>{g.group}</h3><ul className="refs">{g.items.map(p => <li key={p.url}><a href={p.url} target="_blank" rel="noreferrer"><span>{p.title}<small>{p.date}</small></span><ExternalLink size={16} /></a></li>)}</ul></section>)}
    <p className="fine">规定和价格会调整，递交前再看一次官网。</p>
  </article>;
}

export default function App() {
  const [page = '', id] = useRoute();
  const [offline, setOffline] = useState<OfflineState>({ ready: false, waiting: false, busy: false, message: '正在保存离线内容…' });
  useEffect(() => { void startOffline(); return subscribeOffline(setOffline); }, []);
  const place = page === 'place' ? placeOf(id) : undefined;
  const section = page === 'place' ? 'places' : page === 'visa' ? 'prep' : page || 'home';
  return <><a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>跳到正文</a>
    <header className="top"><a className="brand" href="#/"><b>西班牙</b><span>2027</span></a><nav aria-label="主导航">{nav.map(n => <a key={n.id} href={n.href} aria-current={section === n.id ? 'page' : undefined}><n.icon size={21} /><span>{n.label}</span></a>)}</nav></header>
    <main id="main" tabIndex={-1}>{place ? <PlacePage place={place} /> : page === 'day' ? <DayPage key={id} day={dayFor(data.days, id)} /> : page === 'places' || page === 'place' ? <PlacesPage city={id} /> : page === 'prep' ? <PrepPage offline={offline} /> : page === 'visa' ? <VisaPage /> : <HomePage />}</main>
    <footer><p>{data.title}</p><p>行程更新：{data.updatedAt}</p></footer>
  </>;
}
