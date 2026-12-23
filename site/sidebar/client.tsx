import { $ } from "../util/jsx-dom.js"
import { BlessedSacrament } from "./blessedsacrament.js"
import { TimeArea } from "./time.js"

document.getElementById('root')!.append($(<>
  <div id="top">
    <BlessedSacrament />
  </div>

  <div id="bottom">

    <div id="info">
      <TimeArea />
      <Weather />
      <FeastDay />
    </div>

  </div>
</>))

function fixDate(ostensibleDate: Date) {
  return new Date(ostensibleDate.getTime() + new Date().getTimezoneOffset() * 60000)
}

function FeastDay() {
  const feastDayEl = $<HTMLDivElement>(<div id="feastday">Saint of the Day</div>)

  const calendar = (window as any).Romcal.Calendar.calendarFor({ country: 'unitedStates' })
  function updateFeastDay() {
    const localDate = fixDate(new Date())
    const yyyymmdd = localDate.toISOString().split('T')[0]
    const feastDayI = calendar.findIndex((day: any) => day.moment.split('T')[0] === yyyymmdd)
    const feastDay = calendar[feastDayI]
    feastDayEl.innerText = feastDay.name

    let tooltip = ''
    for (let i = 0; i < 30; i++) {
      let index = feastDayI + i + 1
      if (index >= calendar.length) index -= calendar.length
      const entry = calendar[index]
      const date = fixDate(new Date(entry.moment.split('T')[0])).toLocaleDateString()
      tooltip += `${date}\t${entry.name}\n`
    }

    feastDayEl.title = tooltip
  }
  updateFeastDay()
  setInterval(updateFeastDay, 1000 * 60 * 60 * 5)

  return feastDayEl
}

function Weather() {
  const node = $<HTMLElement>(<div>
    <div id="temprow">
      <div id="temperature">87 Fº</div>
      <img id="weather-icon" src="" />
    </div>
    <div id="weather-full">It's gonna rain or somethin.</div>
  </div>)

  updateWeather()
  setInterval(updateWeather, 1000 * 60 * 5)

  function updateWeather() {
    navigator.geolocation.getCurrentPosition(async pos => {
      const { latitude, longitude } = pos.coords
      const points = await fetch(`https://api.weather.gov/points/${latitude},${longitude}`).then(res => res.json())
      const forecastNow = await fetch(points.properties.forecastHourly).then(res => res.json())
      const forecastLater = await fetch(points.properties.forecast).then(res => res.json())
      const now = forecastNow.properties.periods[0]
      const later = forecastLater.properties.periods[0]

      node.querySelector<HTMLElement>('#temperature')!.innerText = `${now.temperature} ${now.temperatureUnit}°`
      node.querySelector<HTMLImageElement>('#weather-icon')!.src = later.icon
      node.querySelector<HTMLElement>('#weather-full')!.innerText = later.detailedForecast
    })
  }

  return node
}
