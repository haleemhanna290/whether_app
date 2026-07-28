const API_KEY = '595a06e432137b1e1e2611084962ff56'

const cityInput = document.getElementById('city')
const result = document.getElementById('result')
const searchBtn = document.getElementById('searchBtn')
const themeToggle = document.getElementById('themeToggle')
const unitToggle = document.getElementById('unitToggle')
const historyDiv = document.getElementById('history')

let units = localStorage.getItem('units') || 'metric'

function initTheme(){
  const saved = localStorage.getItem('theme')
  if(saved === 'dark') document.body.classList.add('dark')
}

function toggleTheme(){
  document.body.classList.toggle('dark')
  const nowDark = document.body.classList.contains('dark')
  localStorage.setItem('theme', nowDark ? 'dark' : 'light')
}

function initUnits(){
  updateUnitButton()
}

function updateUnitButton(){
  unitToggle.textContent = units === 'metric' ? '°C' : '°F'
}

function toggleUnit(){
  units = units === 'metric' ? 'imperial' : 'metric'
  localStorage.setItem('units', units)
  updateUnitButton()
}

searchBtn.addEventListener('click', getWeather)
themeToggle.addEventListener('click', toggleTheme)
unitToggle.addEventListener('click', toggleUnit)
cityInput.addEventListener('keydown', (e)=> { if(e.key === 'Enter') getWeather() })

initTheme()
initUnits()
renderHistory()

function setLoading(isLoading){
  if(isLoading){
    result.innerHTML = `<div class="spinner" role="status"></div>`
  }
  searchBtn.disabled = isLoading
  cityInput.disabled = isLoading
  unitToggle.disabled = isLoading
}

async function getWeather(){
  const city = cityInput.value.trim()
  if(!city){
    showError('Please enter a city name')
    return
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${units}`

  try{
    setLoading(true)
    const res = await fetch(url)
    const data = await res.json()
    if(res.ok){
      renderWeather(data)
      saveLastSearch(data.name)
      renderHistory()
    } else {
      showError(data.message || 'Unable to find that city')
    }
  } catch(e){
    showError('Network error')
    console.error(e)
  } finally {
    setLoading(false)
  }
}

function renderWeather(data){
  const { name } = data
  const temp = Math.round(data.main.temp)
  const humidity = data.main.humidity
  const wind = data.wind
  const desc = data.weather && data.weather[0] && data.weather[0].description
  const icon = data.weather && data.weather[0] && data.weather[0].icon
  const iconUrl = icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : ''
  const unitSym = units === 'metric' ? 'C' : 'F'
  const windUnit = units === 'metric' ? 'm/s' : 'mph'

  result.innerHTML = `
    <div class="card">
      <div class="row">
        <div>
          <div class="big">${temp}°${unitSym}</div>
          <div class="muted meta">${name}</div>
          <div class="muted">${desc || ''}</div>
        </div>
        <div class="meta">
          ${iconUrl ? `<img src="${iconUrl}" alt="${desc}"/>` : ''}
          <div class="muted">Humidity: ${humidity}%</div>
          <div class="muted">Wind: ${wind.speed} ${windUnit}</div>
        </div>
      </div>
    </div>
  `
}

function showError(message){
  result.innerHTML = `<div class="card error">${message}</div>`
}

function saveLastSearch(city){
  try{
    const raw = localStorage.getItem('history')
    const list = raw ? JSON.parse(raw) : []
    // keep unique recent
    const filtered = [city, ...list.filter(c => c.toLowerCase() !== city.toLowerCase())].slice(0,5)
    localStorage.setItem('history', JSON.stringify(filtered))
  } catch(e){ console.warn('history save failed', e) }
}

function renderHistory(){
  historyDiv.innerHTML = ''
  try{
    const raw = localStorage.getItem('history')
    const list = raw ? JSON.parse(raw) : []
    list.forEach(c => {
      const btn = document.createElement('button')
      btn.textContent = c
      btn.addEventListener('click', ()=>{ cityInput.value = c; getWeather() })
      historyDiv.appendChild(btn)
    })
  } catch(e){ /* ignore */ }
}
