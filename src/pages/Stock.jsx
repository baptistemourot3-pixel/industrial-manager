
import { useEffect, useMemo, useState } from 'react'
import './Stock.css'

const STORAGE_KEY = 'industrial-manager-stock-v1'

const initialStock = [
  {
    id: '1',
    reference: 'ROU-6204',
    name: 'Roulement 6204',
    category: 'Mécanique',
    quantity: 25,
    unit: 'pièce',
    price: 8.5,
    minimum: 5,
    supplier: 'SKF',
    location: 'Magasin A'
  },
  {
    id: '2',
    reference: 'VIS-M8',
    name: 'Vis CHC M8 x 30',
    category: 'Visserie',
    quantity: 120,
    unit: 'pièce',
    price: 0.18,
    minimum: 30,
    supplier: 'Fabory',
    location: 'Magasin B'
  },
  {
    id: '3',
    reference: 'HUI-ISO46',
    name: 'Huile hydraulique ISO 46',
    category: 'Lubrification',
    quantity: 8,
    unit: 'litre',
    price: 6.9,
    minimum: 10,
    supplier: 'TotalEnergies',
    location: 'Atelier'
  },
  {
    id: '4',
    reference: 'COR-SPB',
    name: 'Courroie SPB 1250',
    category: 'Transmission',
    quantity: 0,
    unit: 'pièce',
    price: 14.5,
    minimum: 3,
    supplier: 'Optibelt',
    location: 'Magasin A'
  }
]

const emptyForm = {
  reference: '',
  name: '',
  category: '',
  quantity: '',
  unit: 'pièce',
  customUnit: '',
  price: '',
  minimum: '',
  supplier: '',
  location: ''
}

function getStatus(item) {
  if (Number(item.quantity) <= 0) return 'Rupture'
  if (Number(item.quantity) <= Number(item.minimum)) return 'Stock faible'
  return 'Disponible'
}

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(value)
}

function Stock() {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : initialStock
    } catch {
      return initialStock
    }
  })

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Toutes')
  const [statusFilter, setStatusFilter] = useState('Tous')
  const [view, setView] = useState('table')
  const [modal, setModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [movement, setMovement] = useState(null)
  const [movementQuantity, setMovementQuantity] = useState('')
  const [movementType, setMovementType] = useState('entrée')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const categories = useMemo(
    () => ['Toutes', ...new Set(items.map(item => item.category).filter(Boolean))],
    [items]
  )

  const filteredItems = items.filter(item => {
    const query = search.toLowerCase()

    const matchesSearch =
      item.reference.toLowerCase().includes(query) ||
      item.name.toLowerCase().includes(query) ||
      item.supplier.toLowerCase().includes(query)

    const matchesCategory =
      category === 'Toutes' || item.category === category

    const matchesStatus =
      statusFilter === 'Tous' || getStatus(item) === statusFilter

    return matchesSearch && matchesCategory && matchesStatus
  })

  const totalValue = items.reduce(
    (total, item) => total + Number(item.quantity) * Number(item.price),
    0
  )

  const lowStock = items.filter(
    item => Number(item.quantity) > 0 &&
      Number(item.quantity) <= Number(item.minimum)
  ).length

  const outOfStock = items.filter(
    item => Number(item.quantity) <= 0
  ).length

  function openAddModal() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setModal(true)
  }

  function openEditModal(item) {
    setEditingId(item.id)
    setForm({
      ...item,
      quantity: String(item.quantity),
      price: String(item.price),
      minimum: String(item.minimum),
      customUnit: ''
    })
    setError('')
    setModal(true)
  }

  function saveItem(event) {
    event.preventDefault()

    const quantity = Number(form.quantity)
    const price = Number(form.price)
    const minimum = Number(form.minimum)

    if (
      !form.reference.trim() ||
      !form.name.trim() ||
      !form.category.trim() ||
      !form.unit ||
      !Number.isFinite(quantity) ||
      quantity < 0 ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isFinite(minimum) ||
      minimum < 0
    ) {
      setError('Vérifie les champs obligatoires et les valeurs numériques.')
      return
    }

    const duplicate = items.some(item =>
      item.reference.toLowerCase() === form.reference.trim().toLowerCase() &&
      item.id !== editingId
    )

    if (duplicate) {
      setError('Cette référence existe déjà.')
      return
    }

    const newItem = {
      id: editingId || crypto.randomUUID(),
      reference: form.reference.trim(),
      name: form.name.trim(),
      category: form.category.trim(),
      quantity,
      unit: form.unit === 'personnalisée'
        ? form.customUnit.trim()
        : form.unit,
      price,
      minimum,
      supplier: form.supplier.trim(),
      location: form.location.trim()
    }

    if (form.unit === 'personnalisée' && !form.customUnit.trim()) {
      setError('Précise ton unité personnalisée.')
      return
    }

    setItems(previous =>
      editingId
        ? previous.map(item => item.id === editingId ? newItem : item)
        : [newItem, ...previous]
    )

    setModal(false)
  }

  function deleteItem(id) {
    if (window.confirm('Supprimer définitivement cette référence ?')) {
      setItems(previous => previous.filter(item => item.id !== id))
    }
  }

  function openMovement(item, type) {
    setMovement(item)
    setMovementType(type)
    setMovementQuantity('')
    setError('')
  }

  function saveMovement(event) {
    event.preventDefault()

    const amount = Number(movementQuantity)

    if (!Number.isInteger(amount) || amount <= 0) {
      setError('Saisis une quantité entière positive.')
      return
    }

    if (movementType === 'sortie' && amount > Number(movement.quantity)) {
      setError('Stock insuffisant pour cette sortie.')
      return
    }

    setItems(previous => previous.map(item =>
      item.id === movement.id
        ? {
            ...item,
            quantity: Number(item.quantity) +
              (movementType === 'entrée' ? amount : -amount)
          }
        : item
    ))

    setMovement(null)
  }

  return (
    <div className="stock-page">

      <div className="stock-heading">
        <div>
          <span className="stock-eyebrow">GESTION DES APPROVISIONNEMENTS</span>
          <h1>Gestion des stocks</h1>
          <p>Gérez vos références, vos quantités et vos valorisations.</p>
        </div>

        <button className="primary-btn" onClick={openAddModal}>
          + Ajouter une pièce
        </button>
      </div>

      <div className="stock-kpis">
        <div className="stock-kpi">
          <span>Références</span>
          <strong>{items.length}</strong>
          <small>Articles enregistrés</small>
        </div>

        <div className="stock-kpi">
          <span>Valeur du stock</span>
          <strong>{formatPrice(totalValue)}</strong>
          <small>Valorisation totale</small>
        </div>

        <div className="stock-kpi warning">
          <span>Stocks faibles</span>
          <strong>{lowStock}</strong>
          <small>À réapprovisionner</small>
        </div>

        <div className="stock-kpi danger">
          <span>Ruptures</span>
          <strong>{outOfStock}</strong>
          <small>Références indisponibles</small>
        </div>
      </div>

      <div className="stock-toolbar">
        <input
          className="stock-search"
          placeholder="Rechercher une référence, une pièce..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select value={category} onChange={event => setCategory(event.target.value)}>
          {categories.map(value =>
            <option key={value} value={value}>{value}</option>
          )}
        </select>

        <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
          <option value="Tous">Tous les états</option>
          <option value="Disponible">Disponible</option>
          <option value="Stock faible">Stock faible</option>
          <option value="Rupture">Rupture</option>
        </select>

        <div className="view-switch">
          <button
            className={view === 'table' ? 'selected' : ''}
            onClick={() => setView('table')}
          >☷ Tableau</button>
          <button
            className={view === 'cards' ? 'selected' : ''}
            onClick={() => setView('cards')}
          >▦ Cartes</button>
        </div>
      </div>

      {view === 'table' ? (
        <div className="stock-table-wrapper">
          <table className="stock-table">
            <thead>
              <tr>
                <th>RÉFÉRENCE</th>
                <th>DÉSIGNATION</th>
                <th>CATÉGORIE</th>
                <th>QUANTITÉ</th>
                <th>PRIX UNIT.</th>
                <th>VALEUR</th>
                <th>ÉTAT</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredItems.map(item => (
                <tr key={item.id}>
                  <td><strong>{item.reference}</strong></td>
                  <td>
                    {item.name}
                    <small className="table-subtitle">
                      {item.location || 'Emplacement non défini'}
                    </small>
                  </td>
                  <td>{item.category}</td>
                  <td>{item.quantity} {item.unit}</td>
                  <td>{formatPrice(item.price)}</td>
                  <td>{formatPrice(item.quantity * item.price)}</td>
                  <td>
                    <span className={`stock-badge ${getStatus(item) === 'Rupture' ? 'badge-danger' : getStatus(item) === 'Stock faible' ? 'badge-warning' : 'badge-success'}`}>
                      {getStatus(item)}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button title="Entrée" onClick={() => openMovement(item, 'entrée')}>+</button>
                      <button title="Sortie" onClick={() => openMovement(item, 'sortie')}>−</button>
                      <button title="Modifier" onClick={() => openEditModal(item)}>✎</button>
                      <button title="Supprimer" onClick={() => deleteItem(item.id)}>×</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredItems.length === 0 && (
            <p className="empty-stock">Aucune pièce trouvée.</p>
          )}
        </div>
      ) : (
        <div className="stock-cards">
          {filteredItems.map(item => (
            <article className="stock-item-card" key={item.id}>
              <div className="stock-card-top">
                <span>{item.reference}</span>
                <span className={`stock-badge ${getStatus(item) === 'Rupture' ? 'badge-danger' : getStatus(item) === 'Stock faible' ? 'badge-warning' : 'badge-success'}`}>
                  {getStatus(item)}
                </span>
              </div>

              <h3>{item.name}</h3>
              <p>{item.category} · {item.location || 'Sans emplacement'}</p>

              <div className="stock-card-quantity">
                <strong>{item.quantity} {item.unit}</strong>
                <span>{formatPrice(item.quantity * item.price)}</span>
              </div>

              <div className="stock-card-actions">
                <button onClick={() => openMovement(item, 'entrée')}>Entrée +</button>
                <button onClick={() => openMovement(item, 'sortie')}>Sortie −</button>
                <button onClick={() => openEditModal(item)}>Modifier</button>
                <button onClick={() => deleteItem(item.id)}>Supprimer</button>
              </div>
            </article>
          ))}

          {filteredItems.length === 0 && (
            <p className="empty-stock">Aucune pièce trouvée.</p>
          )}
        </div>
      )}

      <p className="stock-footer">
        {filteredItems.length} référence(s) affichée(s) sur {items.length}.
        Données actuellement enregistrées dans ce navigateur.
      </p>

      {modal && (
        <div className="stock-overlay">
          <form className="stock-modal" onSubmit={saveItem}>
            <div className="modal-heading">
              <div>
                <h2>{editingId ? 'Modifier une pièce' : 'Ajouter une pièce'}</h2>
                <p>Renseigne les informations de la référence.</p>
              </div>
              <button type="button" onClick={() => setModal(false)}>×</button>
            </div>

            <div className="form-grid">
              <label>
                Référence *
                <input required value={form.reference} onChange={e => setForm({...form, reference:e.target.value})} placeholder="Ex : ROU-6204"/>
              </label>

              <label>
                Désignation *
                <input required value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="Nom de la pièce"/>
              </label>

              <label>
                Catégorie *
                <input required value={form.category} onChange={e => setForm({...form, category:e.target.value})} placeholder="Mécanique"/>
              </label>

              <label>
                Quantité *
                <input required type="number" min="0" step="any" value={form.quantity} onChange={e => setForm({...form, quantity:e.target.value})}/>
              </label>

              <label>
                Unité *
                <select value={form.unit} onChange={e => setForm({...form, unit:e.target.value})}>
                  <option value="pièce">Pièce</option>
                  <option value="kg">Kilogramme (kg)</option>
                  <option value="litre">Litre (L)</option>
                  <option value="mètre">Mètre (m)</option>
                  <option value="m²">Mètre carré (m²)</option>
                  <option value="m³">Mètre cube (m³)</option>
                  <option value="personnalisée">Personnalisée</option>
                </select>
              </label>

              {form.unit === 'personnalisée' && (
                <label>
                  Nom de l'unité *
                  <input value={form.customUnit} onChange={e => setForm({...form, customUnit:e.target.value})} placeholder="Ex : bobine"/>
                </label>
              )}

              <label>
                Prix unitaire (€) *
                <input required type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({...form, price:e.target.value})}/>
              </label>

              <label>
                Seuil minimum *
                <input required type="number" min="0" step="any" value={form.minimum} onChange={e => setForm({...form, minimum:e.target.value})}/>
              </label>

              <label>
                Fournisseur
                <input value={form.supplier} onChange={e => setForm({...form, supplier:e.target.value})} placeholder="Nom du fournisseur"/>
              </label>

              <label>
                Emplacement
                <input value={form.location} onChange={e => setForm({...form, location:e.target.value})} placeholder="Ex : Magasin A"/>
              </label>
            </div>

            {error && <p className="stock-error">{error}</p>}

            <div className="modal-actions">
              <button type="button" onClick={() => setModal(false)}>Annuler</button>
              <button type="submit" className="primary-btn">
                {editingId ? 'Enregistrer les modifications' : 'Ajouter la pièce'}
              </button>
            </div>
          </form>
        </div>
      )}

      {movement && (
        <div className="stock-overlay">
          <form className="stock-modal movement-modal" onSubmit={saveMovement}>
            <div className="modal-heading">
              <div>
                <h2>{movementType === 'entrée' ? 'Entrée de stock' : 'Sortie de stock'}</h2>
                <p>{movement.reference} — {movement.name}</p>
              </div>
              <button type="button" onClick={() => setMovement(null)}>×</button>
            </div>

            <p>Stock actuel : <strong>{movement.quantity} {movement.unit}</strong></p>

            <label>
              Quantité à {movementType === 'entrée' ? 'ajouter' : 'retirer'}
              <input
                autoFocus
                type="number"
                min="1"
                step="1"
                required
                value={movementQuantity}
                onChange={e => setMovementQuantity(e.target.value)}
              />
            </label>

            {error && <p className="stock-error">{error}</p>}

            <div className="modal-actions">
              <button type="button" onClick={() => setMovement(null)}>Annuler</button>
              <button type="submit" className="primary-btn">Valider le mouvement</button>
            </div>
          </form>
        </div>
      )}

    </div>
  )
}

export default Stock
