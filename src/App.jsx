import React, { useMemo, useState } from "react";
import {
  Bell,
  CheckCircle2,
  CircleAlert,
  CloudSun,
  Settings2,
  Waves,
  Wind,
} from "lucide-react";

function degToCompass(deg) {
  const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const index = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
  return directions[index];
}

function inRange(value, min, max) {
  return value >= min && value <= max;
}

function isWrappedNoGo(value, start, end) {
  return value >= start || value <= end;
}

function scoreLabel(score) {
  if (score >= 5) return { text: "GO", tone: "emerald" };
  if (score >= 3) return { text: "CLOSE", tone: "amber" };
  return { text: "NO GO", tone: "rose" };
}

const forecast = [
  { day: "Today", date: "Tue Mar 17", daysOut: 0, swellHeight: 3.8, period: 11, swellDir: 318, windDir: 62, windSpeed: 16 },
  { day: "Tomorrow", date: "Wed Mar 18", daysOut: 1, swellHeight: 4.4, period: 12, swellDir: 321, windDir: 148, windSpeed: 12 },
  { day: "Day 3", date: "Thu Mar 19", daysOut: 2, swellHeight: 5.0, period: 13, swellDir: 327, windDir: 140, windSpeed: 9 },
  { day: "Day 4", date: "Fri Mar 20", daysOut: 3, swellHeight: 5.7, period: 14, swellDir: 333, windDir: 130, windSpeed: 11 },
  { day: "Day 5", date: "Sat Mar 21", daysOut: 4, swellHeight: 6.4, period: 15, swellDir: 342, windDir: 24, windSpeed: 14 },
  { day: "Day 6", date: "Sun Mar 22", daysOut: 5, swellHeight: 4.6, period: 12, swellDir: 312, windDir: 258, windSpeed: 13 },
];

export default function App() {
  const [settings, setSettings] = useState({
    heightMin: 4,
    heightMax: 6,
    periodMin: 11,
    periodMax: 15,
    swellDirMin: 310,
    swellDirMax: 350,
    badWindStart: 250,
    badWindEnd: 80,
    maxWindSpeed: 15,
    alertMinDaysOut: 3,
    alertMaxDaysOut: 4,
  });

  const evaluations = useMemo(() => {
    return forecast.map((item) => {
      const heightPass = inRange(item.swellHeight, settings.heightMin, settings.heightMax);
      const periodPass = inRange(item.period, settings.periodMin, settings.periodMax);
      const swellDirPass = inRange(item.swellDir, settings.swellDirMin, settings.swellDirMax);
      const windZoneBad = isWrappedNoGo(item.windDir, settings.badWindStart, settings.badWindEnd);
      const windSpeedPass = item.windSpeed <= settings.maxWindSpeed;
      const windowPass = item.daysOut >= settings.alertMinDaysOut - 1 && item.daysOut <= settings.alertMaxDaysOut - 1;
      const score = [heightPass, periodPass, swellDirPass, !windZoneBad, windSpeedPass].filter(Boolean).length;
      const result = scoreLabel(score);
      const alert = heightPass && periodPass && swellDirPass && !windZoneBad && windSpeedPass && windowPass;

      return {
        ...item,
        heightPass,
        periodPass,
        swellDirPass,
        windZoneBad,
        windSpeedPass,
        windowPass,
        score,
        result,
        alert,
      };
    });
  }, [settings]);

  const nextAlert = evaluations.find((item) => item.alert) || null;

  const handleNumber = (key) => (e) => setSettings((prev) => ({ ...prev, [key]: Number(e.target.value) }));

  return (
    <div className="page">
      <div className="container">
        <header className="card hero">
          <div>
            <div className="pill dark"><Waves size={16} /> BH Surf Forecast</div>
            <h1>BH Surf Forecast</h1>
            <p className="lead">
              Version 1 web prototype for your Mokulēʻia surf trigger. It grades forecast windows,
              highlights 3–4 day alert opportunities, and gives you a clean base for live NOAA, Windy,
              and buoy data later.
            </p>
          </div>
          <div className="card soft summary">
            <div className="mini-title">Current rule</div>
            <p><strong>Swell:</strong> {settings.heightMin}-{settings.heightMax} ft • {settings.periodMin}-{settings.periodMax}s • {settings.swellDirMin}°-{settings.swellDirMax}°</p>
            <p><strong>No-go wind:</strong> {settings.badWindStart}°-{settings.badWindEnd}°</p>
            <p><strong>Max wind:</strong> {settings.maxWindSpeed} mph</p>
            <p><strong>Alert window:</strong> {settings.alertMinDaysOut}-{settings.alertMaxDaysOut} days out</p>
          </div>
        </header>

        <section className="grid two">
          <div className="card">
            <div className="section-title"><Settings2 size={18} /> Rule editor</div>
            <div className="form-grid">
              {[
                ["Height min", "heightMin", 0.1],
                ["Height max", "heightMax", 0.1],
                ["Period min", "periodMin", 1],
                ["Period max", "periodMax", 1],
                ["Swell dir min", "swellDirMin", 1],
                ["Swell dir max", "swellDirMax", 1],
                ["No-go wind start", "badWindStart", 1],
                ["No-go wind end", "badWindEnd", 1],
                ["Max wind speed", "maxWindSpeed", 1],
                ["Alert min day", "alertMinDaysOut", 1],
                ["Alert max day", "alertMaxDaysOut", 1],
              ].map(([label, key, step]) => (
                <label key={key}>
                  <span>{label}</span>
                  <input type="number" step={step} value={settings[key]} onChange={handleNumber(key)} />
                </label>
              ))}
            </div>
            <div className="note green">
              <strong>Version 1 scope:</strong> Mokulēʻia only, sample data for now, 3–4 day alerts, phone-friendly web layout, and room to add live data plus a session feedback form next.
            </div>
          </div>

          <div className="stack">
            <div className="card">
              <div className="section-title"><Bell size={18} /> Next alert window</div>
              <div className="alert-header">
                <div>
                  <h2>{nextAlert ? `${nextAlert.day} • ${nextAlert.date}` : "No alert in the target window"}</h2>
                  <p>
                    {nextAlert
                      ? `Mokulēʻia GO predicted ${nextAlert.daysOut + 1} days out: ${nextAlert.swellHeight} ft @ ${nextAlert.period}s from ${nextAlert.swellDir}° (${degToCompass(nextAlert.swellDir)}). Wind ${nextAlert.windDir}° (${degToCompass(nextAlert.windDir)}) at ${nextAlert.windSpeed} mph.`
                      : "No 3–4 day GO window is currently predicted by the prototype data."}
                  </p>
                </div>
                <span className={`badge ${nextAlert ? "good" : "neutral"}`}>{nextAlert ? "Alert ready" : "Stand by"}</span>
              </div>
            </div>

            <div className="card">
              <div className="section-title"><CloudSun size={18} /> Forecast board</div>
              <div className="forecast-grid">
                {evaluations.map((item) => (
                  <article className="forecast-card" key={item.date}>
                    <div className="forecast-top">
                      <div>
                        <div className="mini-title">{item.day}</div>
                        <h3>{item.date}</h3>
                        <p>{item.daysOut + 1} days out</p>
                      </div>
                      <span className={`badge ${item.alert ? "good" : item.result.tone}`}>{item.alert ? "ALERT" : item.result.text}</span>
                    </div>
                    <div className="metric-row">
                      <div className="metric">
                        <div className="metric-label"><Waves size={15} /> Swell</div>
                        <strong>{item.swellHeight} ft @ {item.period}s</strong>
                        <span>{item.swellDir}° {degToCompass(item.swellDir)}</span>
                      </div>
                      <div className="metric">
                        <div className="metric-label"><Wind size={15} /> Wind</div>
                        <strong>{item.windSpeed} mph</strong>
                        <span>{item.windDir}° {degToCompass(item.windDir)}</span>
                      </div>
                    </div>
                    <div className="checks">
                      {[
                        ["Height in range", item.heightPass],
                        ["Period in range", item.periodPass],
                        ["Swell direction in range", item.swellDirPass],
                        ["Wind outside no-go zone", !item.windZoneBad],
                        ["Wind speed acceptable", item.windSpeedPass],
                        [`Inside ${settings.alertMinDaysOut}-${settings.alertMaxDaysOut} day alert window`, item.windowPass],
                      ].map(([label, pass]) => (
                        <div className="check" key={label}>
                          <span>{label}</span>
                          <strong className={pass ? "pass" : "fail"}>{pass ? "Pass" : "Fail"}</strong>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid three">
          <div className="card soft">
            <div className="section-title"><CheckCircle2 size={18} /> V1 launch scope</div>
            <p>Mokulēʻia only, one clean rule set, one web app, one alert path, and one feedback loop to improve accuracy over time.</p>
          </div>
          <div className="card soft">
            <div className="section-title"><Bell size={18} /> Notification path</div>
            <p>Start with browser or email alerts. SMS can come later if you decide it is worth paying for.</p>
          </div>
          <div className="card soft">
            <div className="section-title"><CircleAlert size={18} /> Next upgrade</div>
            <p>Replace sample data with live NOAA, Windy, and buoy data, then add your post-surf feedback form.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
