let registroEventos = []

const SALAS_CLASES = ["Be Hopper", "New Orleans", "Savoy"]
const OTRAS_UBICACIONES = ["Antiguo Casino de Ciudad Real", "Parque de Gasset", "Prado"]

const form = document.getElementById('registroActividad')
const tipoEventoSelect = document.getElementById('tipo_evento')
const fechaHoraInput = document.getElementById('fecha_hora')
const ubicacionDiv = document.getElementById('ubicacion_disponible')
const submitButton = document.getElementById('submit_button')
const claseFields = document.getElementById('clase_fields')
const actividadFields = document.getElementById('actividad_fields')
const commonFields = document.querySelector('.common-fields')

function saveEvents() {
    localStorage.setItem('registroSwingEvents', JSON.stringify(registroEventos))
}

function loadEvents() {
    const savedEvents = localStorage.getItem('registroSwingEvents')
    if (savedEvents) registroEventos = JSON.parse(savedEvents)
}

tipoEventoSelect.addEventListener('change', function() {
    const tipo = tipoEventoSelect.value
    commonFields.style.display = 'block'
    submitButton.disabled = true
    
    claseFields.style.display = 'none'
    actividadFields.style.display = 'none'

    if (tipo === 'Clase') claseFields.style.display = 'block'
    else if (tipo === 'Actividad') actividadFields.style.display = 'block'

    checkAvailability()
})

fechaHoraInput.addEventListener('change', checkAvailability)

function checkAvailability() {
    const fechaHoraStr = fechaHoraInput.value
    const tipo = tipoEventoSelect.value
    ubicacionDiv.innerHTML = ''
    submitButton.disabled = true
    if (!fechaHoraStr || !tipo) return

    const eventosMismaHora = registroEventos.filter(e => e.fecha_hora === fechaHoraStr)
    const ubicacionesOcupadas = eventosMismaHora.map(e => e.ubicacion)
    
    let ubicacionesDisponibles = []
    let mensaje = ''
    
    if (tipo === 'Clase') {
        ubicacionesDisponibles = SALAS_CLASES.filter(sala => !ubicacionesOcupadas.includes(sala))
        mensaje = ubicacionesDisponibles.length === 0
            ? `<p class="error">No hay salas de clase disponibles a esa hora.</p>`
            : `<p class="success">Salas disponibles:</p>`
    } else if (tipo === 'Actividad') {
        let todasUbicaciones = [...OTRAS_UBICACIONES]
        SALAS_CLASES.forEach(sala => {
            if (!ubicacionesOcupadas.includes(sala)) todasUbicaciones.push(sala)
        })
        ubicacionesDisponibles = todasUbicaciones.filter(u => !ubicacionesOcupadas.includes(u))
        mensaje = ubicacionesDisponibles.length === 0
            ? `<p class="error"> No hay ubicaciones disponibles a esa hora.</p>`
            : `<p class="success"> Ubicaciones disponibles:</p>`
    }
    
    ubicacionDiv.innerHTML = mensaje
    if (ubicacionesDisponibles.length > 0) {
        ubicacionesDisponibles.forEach(ubicacion => {
            ubicacionDiv.innerHTML += `
                <input type="radio" id="ub_${ubicacion.replace(/\s/g, '_')}" name="ubicacion" value="${ubicacion}" required>
                <label for="ub_${ubicacion.replace(/\s/g, '_')}">${ubicacion}</label><br>
            `
        })
        submitButton.disabled = false
    }
}

function updateLocationCell(row) {
    const actividadCelda = row.querySelector('.actividad-celda')
    const ubicacionCelda = row.querySelector('.ubicacion-celda')
    const renderedLocations = new Set()
    Array.from(actividadCelda.querySelectorAll('.draggable-activity')).forEach(card => {
        const ubicacion = card.getAttribute('data-ubicacion')
        if (ubicacion) renderedLocations.add(ubicacion)
    })
    const locationsArray = Array.from(renderedLocations)
    ubicacionCelda.textContent = locationsArray.length > 0 ? locationsArray.join(', ') : ''
}

form.addEventListener('submit', function(event) {
    event.preventDefault()

    const data = new FormData(form)
    const tipo = data.get('tipo_evento')
    const ubicacion = data.get('ubicacion')
    
    const nuevoEvento = {
        id: 'actividad-' + Date.now(),
        tipo: tipo,
        fecha_hora: data.get('fecha_hora'),
        nombre: data.get('nombre_actividad'),
        profesores: data.get('profesores'),
        estilo: Array.from(form.querySelectorAll('input[name="estilo"]:checked')).map(cb => cb.value).join(', '),
        descripcion: data.get('descripcion'),
        ubicacion: ubicacion
    }
    
    if (tipo === 'Clase') {
        nuevoEvento.nivel = data.get('nivel')
    } else {
        nuevoEvento.subtipo = data.get('subtipo_actividad')
        nuevoEvento.banda = data.get('banda') === 'si'
    }

    registroEventos.push(nuevoEvento)
    renderizarEventoEnTabla(nuevoEvento)
    saveEvents()

    alert(`Evento "${nuevoEvento.nombre}" (${tipo}) registrado y asignado a ${ubicacion}.`)
    form.reset()
    submitButton.disabled = true
    ubicacionDiv.innerHTML = ''
    commonFields.style.display = 'none'
    claseFields.style.display = 'none'
    actividadFields.style.display = 'none'
})

function renderizarEventoEnTabla(evento) {
    if (!evento || !evento.fecha_hora) return

    const parts = evento.fecha_hora.split('T')
    if (parts.length < 2) return
    const [fechaStr, horaStr] = parts
    const [anio, mes, dia] = fechaStr.split('-')
    let diaTabla = ''
    if (dia === '10') diaTabla = 'viernes'
    else if (dia === '11') diaTabla = 'sabado'
    else if (dia === '12') diaTabla = 'domingo'
    else return

    const hora = parseInt(horaStr.split(':')[0], 10)
    let rangoHorarioClave = ''
    if (diaTabla === 'viernes') {
        if (hora >= 20 && hora < 21) rangoHorarioClave = '20:00-21:00'
        else if (hora >= 21 && hora < 22) rangoHorarioClave = '21:00-22:00'
        else if (hora >= 22 && hora < 23) rangoHorarioClave = '22:00-23:00'
        else if (hora >= 23 && hora < 24) rangoHorarioClave = '23:00-00:00'
    } else if (diaTabla === 'sabado') {
        if (hora >= 17 && hora < 19) rangoHorarioClave = '17:00-19:00' 
        else if (hora >= 19 && hora < 21) rangoHorarioClave = '19:00-21:00' 
        else if (hora >= 21 && hora < 23) rangoHorarioClave = '21:00-23:00' 
        else if (hora >= 23 && hora < 24) rangoHorarioClave = '23:00-00:00' 
    } else if (diaTabla === 'domingo') {
        if (hora >= 16 && hora < 17) rangoHorarioClave = '16:00-17:00'
        else if (hora >= 17 && hora < 18) rangoHorarioClave = '17:00-18:00'
        else if (hora >= 18 && hora < 19) rangoHorarioClave = '18:00-19:00'
        else if (hora >= 19 && hora < 20) rangoHorarioClave = '19:00-20:00'
    }

    if (!rangoHorarioClave) return

    const cellSelector = `tr[data-dia="${diaTabla}"] td.hora[data-rango="${rangoHorarioClave}"]`
    const horaCell = document.querySelector(cellSelector)
    if (!horaCell) return
    const fila = horaCell.closest('tr')
    if (!fila) return

    const actividadCelda = fila.querySelector('.actividad-celda')

    const draggableCard = document.createElement('div')
    draggableCard.id = evento.id
    draggableCard.className = `draggable-activity ${evento.tipo === 'Clase' ? 'draggable-class' : 'draggable-activity-card'}`
    draggableCard.setAttribute('draggable', 'true')
    draggableCard.setAttribute('data-id', evento.id)
    draggableCard.setAttribute('data-ubicacion', evento.ubicacion)
    const horaInicioFormatted = horaStr.substring(0, 5)
    draggableCard.innerHTML = `(${horaInicioFormatted}) <strong>${evento.nombre}</strong> <br>(${evento.ubicacion})`

    draggableCard.addEventListener('dragstart', handleDragStart)
    draggableCard.addEventListener('dragend', handleDragEnd)
    draggableCard.addEventListener('click', () => openModal(evento.id))

    const existingCard = document.getElementById(evento.id)
    if (existingCard) existingCard.remove()

    actividadCelda.appendChild(draggableCard)
    updateLocationCell(fila)
}

function getRowId(row) {
    const dia = row.getAttribute('data-dia')
    const horaCell = row.querySelector('.hora')
    const rango = horaCell ? horaCell.getAttribute('data-rango') : ''
    return `${dia}_${rango}`
}

function handleDragStart(e) {
    const eventId = e.target.getAttribute('data-id')
    const ubicacion = e.target.getAttribute('data-ubicacion') || ''
    e.dataTransfer.setData('text/plain', eventId)
    e.dataTransfer.setData('text/ubicacion', ubicacion)
    const filaOrigen = e.target.closest('tr')
    if (filaOrigen) e.dataTransfer.setData('text/oldRowId', getRowId(filaOrigen))
    e.target.classList.add('is-dragging')
    e.target.style.opacity = '0.4'
}

function handleDragOver(e) {
    e.preventDefault()
    if (e.currentTarget.classList.contains('drop-target')) e.currentTarget.classList.add('drag-over')
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over')
}

function handleDrop(e) {
    e.preventDefault()
    e.currentTarget.classList.remove('drag-over')

    const eventId = e.dataTransfer.getData('text/plain')
    const ubicacion = e.dataTransfer.getData('text/ubicacion')
    const evento = registroEventos.find(ev => ev.id === eventId)
    const oldRowId = e.dataTransfer.getData('text/oldRowId')

    if (!evento) return

    const celdaDestino = e.currentTarget
    const filaDestino = celdaDestino.closest('tr')
    if (!filaDestino) return

    const nuevaHoraRango = filaDestino.querySelector('.hora')?.getAttribute('data-rango')
    const nuevoDia = filaDestino.getAttribute('data-dia')
    if (!nuevaHoraRango || !nuevoDia) return

    const nuevaHoraInicio = nuevaHoraRango.split('-')[0]

    const ubicacionYaPresente = Array.from(celdaDestino.querySelectorAll('.draggable-activity'))
        .some(el => el.getAttribute('data-id') !== eventId && el.getAttribute('data-ubicacion') === ubicacion)

    if (ubicacionYaPresente) {
        alert(` No se puede mover. La ubicación ${ubicacion} ya está ocupada por otro evento en ese rango horario.`)
        const existing = document.getElementById(eventId)
        if (existing) existing.style.opacity = '1'
        return
    }

    const diaNum = (nuevoDia === 'viernes' ? '10' : (nuevoDia === 'sabado' ? '11' : '12'))
    const nuevaFechaHora = `2025-10-${diaNum}T${nuevaHoraInicio}`
    evento.fecha_hora = nuevaFechaHora

    saveEvents()

    const previa = document.getElementById(eventId)
    if (previa) previa.remove()

    renderizarEventoEnTabla(evento)

    if (oldRowId) {
        const [oldDia, oldRango] = oldRowId.split('_')
        const oldRowCell = document.querySelector(`tr[data-dia="${oldDia}"] td.hora[data-rango="${oldRango}"]`)
        if (oldRowCell) {
            const oldRow = oldRowCell.closest('tr')
            setTimeout(() => {
                updateLocationCell(oldRow)
                updateLocationCell(filaDestino)
            }, 10)
        } else {
            setTimeout(() => updateLocationCell(filaDestino), 10)
        }
    } else {
        setTimeout(() => updateLocationCell(filaDestino), 10)
    }

    alert(`Actividad "${evento.nombre}" reubicada el ${nuevoDia} a las ${nuevaHoraRango}.`)
}

function handleDragEnd(e) {
    e.target.classList.remove('is-dragging')
    e.target.style.opacity = '1'
    const id = e.target.getAttribute && e.target.getAttribute('data-id')
    if (id) {
        const ev = registroEventos.find(x => x.id === id)
        if (ev && !document.getElementById(id)) {
            renderizarEventoEnTabla(ev)
        }
    }
}

const modal = document.getElementById('infoModal')
const closeButton = document.querySelector('.close-button')

function openModal(eventId) {
    const evento = registroEventos.find(e => e.id === eventId)
    if (!evento) return

    document.getElementById('modal_nombre').textContent = evento.nombre
    document.getElementById('modal_tipo').textContent = evento.tipo
    document.getElementById('modal_ubicacion').textContent = evento.ubicacion

    const fecha = new Date(evento.fecha_hora)
    const options = { weekday: 'long', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }
    document.getElementById('modal_fecha').textContent = fecha.toLocaleDateString('es-ES', options)
    
    let detallesHTML = ``
    if (evento.profesores) detallesHTML += `<p><strong>Profesor/es:</strong> ${evento.profesores}</p>`
    if (evento.estilo) detallesHTML += `<p><strong>Estilo(s):</strong> ${evento.estilo}</p>`
    if (evento.tipo === 'Clase') detallesHTML += `<p><strong>Nivel:</strong> ${evento.nivel}</p>`
    else {
        detallesHTML += `<p><strong>Subtipo:</strong> ${evento.subtipo}</p>`
        if (evento.banda) detallesHTML += `<p><strong>Banda en directo:</strong> Sí</p>`
    }
    if (evento.descripcion) detallesHTML += `<h4>Descripción:</h4><p>${evento.descripcion}</p>`

    document.getElementById('modal_detalles').innerHTML = detallesHTML
    modal.style.display = 'block'
}

closeButton.onclick = () => modal.style.display = 'none'
window.onclick = e => { if (e.target == modal) modal.style.display = 'none' }

document.addEventListener('DOMContentLoaded', () => {
    loadEvents()
    registroEventos.forEach(evento => renderizarEventoEnTabla(evento))
    document.querySelectorAll('.drop-target').forEach(target => {
        target.addEventListener('dragover', handleDragOver)
        target.addEventListener('dragleave', handleDragLeave)
        target.addEventListener('drop', handleDrop)
    })
})


function resetEvents() {
    
    if (!confirm('¿Estás seguro de que quieres borrar todos los eventos del horario? Esta acción no se puede deshacer.')) {
        return; 
    }

    localStorage.removeItem('registroSwingEvents');


    registroEventos = [];

    
    alert(' El horario ha sido borrado correctamente.');
    location.reload(); 
}