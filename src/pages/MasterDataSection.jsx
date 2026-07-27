import { useState, useEffect, useCallback } from 'react'
import { adminAPI } from '../services/api'
import { SectionHeader } from '../components/SharedComponents'
import {
  Plus, Pencil, Trash2, ToggleLeft, ToggleRight,
  ChevronDown, ChevronRight, Bell, X, Check, Loader2,
  Building2, Layers, DoorOpen, Tag, Search
} from 'lucide-react'

const ICON_OPTIONS = [
  'flash-outline', 'water-outline', 'hammer-outline', 'sparkles-outline',
  'desktop-outline', 'man-outline', 'shield-outline', 'construct-outline',
  'color-palette-outline', 'leaf-outline', 'wifi-outline', 'bulb-outline',
]

const COLOR_OPTIONS = [
  '#f59e0b', '#3b82f6', '#ec4899', '#10b981',
  '#8b5cf6', '#ef4444', '#0ea5e9', '#6b7280',
  '#f97316', '#14b8a6', '#a855f7', '#84cc16',
]

const DESIGNATION_OPTIONS = [
  '', 'Electrician', 'Plumber', 'Carpenter', 'Cleaner',
  'Technician', 'Safety Officer',
]

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-[#0f172a]/60 flex items-center justify-center z-[300] p-5 backdrop-blur-[2px]" onClick={onClose}>
      <div className="bg-white rounded-[20px] w-full max-w-[500px] max-h-[90vh] flex flex-col shadow-[0_30px_80px_rgba(0,0,0,0.22)] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-[18px_22px] border-b border-[#f3f4f6] shrink-0">
          <span className="text-[15px] font-extrabold text-[#0f172a]">{title}</span>
          <button className="w-8 h-8 rounded-lg bg-[#f3f4f6] border-none cursor-pointer flex items-center justify-center text-[#374151] hover:bg-[#fee2e2] hover:text-[#dc2626]" onClick={onClose}><X size={14} /></button>
        </div>
        <div className="overflow-y-auto p-[20px] flex flex-col gap-[14px]">{children}</div>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-[6px]">
      <label className="text-[11px] font-bold text-[#94a3b8] tracking-[0.5px] uppercase">{label}</label>
      {children}
    </div>
  )
}

function Input({ ...props }) {
  return <input className="w-full border-[1.5px] border-[#e2e8f0] rounded-[10px] px-3 py-[10px] text-[14px] text-[#0f172a] outline-none focus:border-[#0f172a] transition-colors" {...props} />
}

function Textarea({ ...props }) {
  return <textarea className="w-full border-[1.5px] border-[#e2e8f0] rounded-[10px] px-3 py-[10px] text-[14px] text-[#0f172a] outline-none focus:border-[#0f172a] transition-colors resize-none" rows={3} {...props} />
}

function Select({ children, ...props }) {
  return (
    <select className="w-full border-[1.5px] border-[#e2e8f0] rounded-[10px] px-3 py-[10px] text-[14px] text-[#0f172a] outline-none focus:border-[#0f172a] transition-colors bg-white" {...props}>
      {children}
    </select>
  )
}

function Btn({ variant = 'primary', size = 'md', loading, children, ...props }) {
  const base = 'inline-flex items-center gap-2 font-bold rounded-[8px] border-none cursor-pointer transition-all duration-150 disabled:opacity-50'
  const sizes = { sm: 'px-[10px] py-[6px] text-[12px]', md: 'px-[14px] py-[9px] text-[13px]' }
  const variants = {
    primary: 'bg-[#0f172a] text-white hover:bg-[#1e293b]',
    danger: 'bg-[#dc2626] text-white hover:bg-[#b91c1c]',
    ghost: 'bg-[#f1f5f9] text-[#374151] hover:bg-[#e2e8f0]',
    success: 'bg-[#16a34a] text-white hover:bg-[#15803d]',
  }
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]}`} disabled={loading} {...props}>
      {loading ? <Loader2 size={13} className="animate-spin" /> : null}
      {children}
    </button>
  )
}

function Toggle({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)} className="border-none bg-transparent cursor-pointer p-0 flex items-center transition-opacity duration-150 active:opacity-60">
      {value
        ? <ToggleRight size={24} className="text-[#16a34a] transition-colors duration-150" />
        : <ToggleLeft size={24} className="text-[#cbd5e1] transition-colors duration-150" />}
    </button>
  )
}
function Badge({ active }) {
  return (
    <span className={`text-[10px] font-bold px-[7px] py-[2px] rounded-[20px] ${active ? 'bg-[#d1fae5] text-[#059669]' : 'bg-[#f1f5f9] text-[#94a3b8]'}`}>
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

function ConfirmDelete({ message, onConfirm, onCancel, loading }) {
  return (
    <Modal title="Confirm Delete" onClose={onCancel}>
      <p className="text-[14px] text-[#374151]">{message}</p>
      <div className="flex gap-3 justify-end mt-2">
        <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>
        <Btn variant="danger" loading={loading} onClick={onConfirm}>Delete</Btn>
      </div>
    </Modal>
  )
}

function CategoryTab({ data, onRefresh }) {
  const [expanded, setExpanded] = useState({})
  const [showCreate, setShowCreate] = useState(false)
  const [showSubCreate, setShowSubCreate] = useState(null)
  const [editCat, setEditCat] = useState(null)
  const [editSub, setEditSub] = useState(null)
  const [delCat, setDelCat] = useState(null)
  const [delSub, setDelSub] = useState(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({ name: '', iconName: ICON_OPTIONS[0], color: COLOR_OPTIONS[0], designation: '', displayOrder: 0 })
  const [subForm, setSubForm] = useState({ name: '', displayOrder: 0 })

  const openEdit = (cat) => { setForm({ name: cat.name, iconName: cat.iconName, color: cat.color, designation: cat.designation || '', displayOrder: cat.displayOrder }); setEditCat(cat) }
  const openSubEdit = (sub) => { setSubForm({ name: sub.name, displayOrder: sub.displayOrder }); setEditSub(sub) }

  const saveCategory = async () => {
    setSaving(true)
    try {
      if (editCat) await adminAPI.updateCategory(editCat.id, form)
      else await adminAPI.createCategory(form)
      setShowCreate(false); setEditCat(null); onRefresh()
    } catch (e) { alert(e?.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  const saveSubCategory = async () => {
    setSaving(true)
    try {
      if (editSub) await adminAPI.updateSubCategory(editSub.id, subForm)
      else await adminAPI.createSubCategory({ ...subForm, categoryId: showSubCreate })
      setShowSubCreate(null); setEditSub(null); onRefresh()
    } catch (e) { alert(e?.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  const deleteCategory = async () => {
    setSaving(true)
    try { await adminAPI.deleteCategory(delCat.id); setDelCat(null); onRefresh() }
    catch (e) { alert(e?.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  const deleteSubCategory = async () => {
    setSaving(true)
    try { await adminAPI.deleteSubCategory(delSub.id); setDelSub(null); onRefresh() }
    catch (e) { alert(e?.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  const toggleCat = async (cat) => {
    try { await adminAPI.updateCategory(cat.id, { isActive: !cat.isActive }); onRefresh() }
    catch (e) { alert('Failed') }
  }

  const toggleSub = async (sub) => {
    try { await adminAPI.updateSubCategory(sub.id, { isActive: !sub.isActive }); onRefresh() }
    catch (e) { alert('Failed') }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <Btn onClick={() => { setForm({ name: '', iconName: ICON_OPTIONS[0], color: COLOR_OPTIONS[0], designation: '', displayOrder: data.length }); setShowCreate(true) }}>
          <Plus size={13} /> Add Category
        </Btn>
      </div>

      {data.length === 0 && <div className="text-center py-12 text-[#94a3b8] text-[14px]">No categories yet. Add one above.</div>}

      {data.map(cat => (
        <div key={cat.id} className="border-[1.5px] border-[#f1f5f9] rounded-[12px] overflow-hidden">
          <div className="flex items-center gap-3 p-[12px_16px] bg-white">
            <button className="border-none bg-transparent cursor-pointer p-0 text-[#94a3b8]" onClick={() => setExpanded(e => ({ ...e, [cat.id]: !e[cat.id] }))}>
              {expanded[cat.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            <div className="w-[28px] h-[28px] rounded-[7px] flex items-center justify-center shrink-0" style={{ background: cat.color + '20' }}>
              <span className="text-[11px] font-black" style={{ color: cat.color }}>{cat.name[0]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-bold text-[#0f172a]">{cat.name}</span>
                <Badge active={cat.isActive} />
              </div>
              <div className="text-[11px] text-[#94a3b8]">{cat.designation || 'No staff mapping'} · {cat.subCategories?.length ?? 0} sub-issues · Order {cat.displayOrder}</div>
            </div>
            <div className="flex items-center gap-2">
              <Toggle value={cat.isActive} onChange={() => toggleCat(cat)} />
              <Btn size="sm" variant="ghost" onClick={() => openEdit(cat)}><Pencil size={11} /></Btn>
              <Btn size="sm" variant="danger" onClick={() => setDelCat(cat)}><Trash2 size={11} /></Btn>
            </div>
          </div>

          {expanded[cat.id] && (
            <div className="bg-[#fafafa] border-t border-[#f1f5f9] p-[10px_14px] flex flex-col gap-2">
              {cat.subCategories?.map(sub => (
                <div key={sub.id} className="flex items-center gap-3 bg-white rounded-[8px] p-[9px_12px] border border-[#f1f5f9]">
                  <span className="text-[13px] text-[#374151] flex-1">{sub.name}</span>
                  <Badge active={sub.isActive} />
                  <span className="text-[11px] text-[#94a3b8]">#{sub.displayOrder}</span>
                  <Toggle value={sub.isActive} onChange={() => toggleSub(sub)} />
                  <Btn size="sm" variant="ghost" onClick={() => openSubEdit(sub)}><Pencil size={11} /></Btn>
                  <Btn size="sm" variant="danger" onClick={() => setDelSub(sub)}><Trash2 size={11} /></Btn>
                </div>
              ))}
              <button className="flex items-center gap-2 text-[12px] text-[#16a34a] font-semibold border-none bg-transparent cursor-pointer p-[6px_4px]"
                onClick={() => { setSubForm({ name: '', displayOrder: cat.subCategories?.length ?? 0 }); setShowSubCreate(cat.id) }}>
                <Plus size={13} /> Add Sub-issue
              </button>
            </div>
          )}
        </div>
      ))}

      {(showCreate || editCat) && (
        <Modal title={editCat ? 'Edit Category' : 'New Category'} onClose={() => { setShowCreate(false); setEditCat(null) }}>
          <Field label="Name"><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Electrical" /></Field>
          <Field label="Icon Name (Ionicons)">
            <Select value={form.iconName} onChange={e => setForm(f => ({ ...f, iconName: e.target.value }))}>
              {ICON_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
            </Select>
          </Field>
          <Field label="Color">
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className="w-7 h-7 rounded-full border-[2px] cursor-pointer transition-all"
                  style={{ background: c, borderColor: form.color === c ? '#0f172a' : 'transparent' }} />
              ))}
            </div>
          </Field>
          <Field label="Staff Designation">
            <Select value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))}>
              {DESIGNATION_OPTIONS.map(d => <option key={d} value={d}>{d || '— None —'}</option>)}
            </Select>
          </Field>
          <Field label="Display Order"><Input type="number" value={form.displayOrder} onChange={e => setForm(f => ({ ...f, displayOrder: parseInt(e.target.value) || 0 }))} /></Field>
          <div className="flex gap-3 justify-end mt-1">
            <Btn variant="ghost" onClick={() => { setShowCreate(false); setEditCat(null) }}>Cancel</Btn>
            <Btn loading={saving} onClick={saveCategory}><Check size={13} /> Save</Btn>
          </div>
        </Modal>
      )}

      {(showSubCreate || editSub) && (
        <Modal title={editSub ? 'Edit Sub-issue' : 'New Sub-issue'} onClose={() => { setShowSubCreate(null); setEditSub(null) }}>
          <Field label="Name"><Input value={subForm.name} onChange={e => setSubForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. AC not working" /></Field>
          <Field label="Display Order"><Input type="number" value={subForm.displayOrder} onChange={e => setSubForm(f => ({ ...f, displayOrder: parseInt(e.target.value) || 0 }))} /></Field>
          <div className="flex gap-3 justify-end mt-1">
            <Btn variant="ghost" onClick={() => { setShowSubCreate(null); setEditSub(null) }}>Cancel</Btn>
            <Btn loading={saving} onClick={saveSubCategory}><Check size={13} /> Save</Btn>
          </div>
        </Modal>
      )}

      {delCat && <ConfirmDelete message={`Delete category "${delCat.name}" and all its sub-issues?`} onConfirm={deleteCategory} onCancel={() => setDelCat(null)} loading={saving} />}
      {delSub && <ConfirmDelete message={`Delete sub-issue "${delSub.name}"?`} onConfirm={deleteSubCategory} onCancel={() => setDelSub(null)} loading={saving} />}
    </div>
  )
}

function BuildingsTab({ data, onRefresh }) {
  const [expanded, setExpanded] = useState({})
  const [expandedFloor, setExpandedFloor] = useState({})
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)
  const [delItem, setDelItem] = useState(null)
  const [remarkModal, setRemarkModal] = useState(null)
  const [remarkText, setRemarkText] = useState('')
  const [search, setSearch] = useState('')

  const [form, setForm] = useState({})

  const openModal = (type, item = null, parentId = null) => {
    if (type === 'building') setForm(item ? { name: item.name, code: item.code } : { name: '', code: '' })
    if (type === 'floor') setForm(item ? { floorNumber: item.floorNumber, floorName: item.floorName } : { floorNumber: 0, floorName: '' })
    if (type === 'room') setForm(item ? { roomNumber: item.roomNumber, roomName: item.roomName } : { roomNumber: '', roomName: '' })
    setModal({ type, item, parentId })
  }

  const save = async () => {
    setSaving(true)
    try {
      const { type, item, parentId } = modal
      if (type === 'building') {
        if (item) await adminAPI.updateBuilding(item.id, form)
        else await adminAPI.createBuilding(form)
      } else if (type === 'floor') {
        if (item) await adminAPI.updateFloor(item.id, form)
        else await adminAPI.createFloor({ ...form, buildingId: parentId })
      } else if (type === 'room') {
        if (item) await adminAPI.updateRoom(item.id, form)
        else await adminAPI.createRoom({ ...form, buildingId: parentId?.buildingId, floorId: parentId?.floorId || null })
      }
      setModal(null); onRefresh()
    } catch (e) { alert(e?.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  const del = async () => {
    setSaving(true)
    try {
      const { type, item } = delItem
      if (type === 'building') await adminAPI.deleteBuilding(item.id)
      else if (type === 'floor') await adminAPI.deleteFloor(item.id)
      else if (type === 'room') await adminAPI.deleteRoom(item.id)
      setDelItem(null); onRefresh()
    } catch (e) { alert(e?.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  const toggle = async (type, item) => {
    try {
      if (type === 'building') await adminAPI.updateBuilding(item.id, { isActive: !item.isActive })
      else if (type === 'floor') await adminAPI.updateFloor(item.id, { isActive: !item.isActive })
      else if (type === 'room') await adminAPI.updateRoom(item.id, { isActive: !item.isActive })
      onRefresh()
    } catch { alert('Failed') }
  }

  const saveRemark = async () => {
    setSaving(true)
    try {
      await adminAPI.updateRoom(remarkModal.id, { remark: remarkText.trim() || null })
      setRemarkModal(null); setRemarkText(''); onRefresh()
    } catch (e) { alert(e?.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  const allRooms = data.flatMap(b => b.rooms || [])
  const filteredRooms = search.trim()
    ? allRooms.filter(r => r.roomNumber.toLowerCase().includes(search.toLowerCase()) || r.roomName.toLowerCase().includes(search.toLowerCase()))
    : null

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 justify-between flex-wrap">
        <div className="flex items-center gap-2 bg-[#f8fafc] border border-[#e2e8f0] rounded-[10px] px-3 py-[9px] flex-1 max-w-[320px]">
          <Search size={14} className="text-[#94a3b8]" />
          <input className="border-none bg-transparent outline-none text-[13px] text-[#0f172a] flex-1" placeholder="Search rooms…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Btn onClick={() => openModal('building')}><Plus size={13} /> Add Building</Btn>
      </div>

      {filteredRooms ? (
        <div className="flex flex-col gap-2">
          <div className="text-[11px] text-[#94a3b8] font-semibold">{filteredRooms.length} room(s) found</div>
          {filteredRooms.map(room => {
            const building = data.find(b => b.id === room.buildingId)
            return (
              <div key={room.id} className="flex items-start gap-3 bg-white border border-[#f1f5f9] rounded-[10px] p-[10px_14px]">
                <DoorOpen size={15} className="text-[#94a3b8] mt-[2px] shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-bold text-[#0f172a]">Room {room.roomNumber}</span>
                    <span className="text-[12px] text-[#374151]">{room.roomName}</span>
                    <Badge active={room.isActive} />
                  </div>
                  <div className="text-[11px] text-[#94a3b8] mt-[2px]">{building?.name}</div>
                  {room.remark && (
                    <div className="flex items-center gap-1 mt-[6px] text-[11px] text-[#d97706] bg-[#fef3c7] rounded-[6px] px-[8px] py-[4px] w-fit">
                      <Bell size={10} /> {room.remark}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Btn size="sm" variant="ghost" onClick={() => { setRemarkModal(room); setRemarkText(room.remark || '') }}><Bell size={11} /></Btn>
                  <Btn size="sm" variant="ghost" onClick={() => openModal('room', room)}><Pencil size={11} /></Btn>
                  <Toggle value={room.isActive} onChange={() => toggle('room', room)} />
                  <Btn size="sm" variant="danger" onClick={() => setDelItem({ type: 'room', item: room })}><Trash2 size={11} /></Btn>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        data.map(building => (
          <div key={building.id} className="border-[1.5px] border-[#f1f5f9] rounded-[14px] overflow-hidden">
            <div className="flex items-center gap-3 p-[13px_16px] bg-white">
              <button className="border-none bg-transparent cursor-pointer p-0 text-[#94a3b8]" onClick={() => setExpanded(e => ({ ...e, [building.id]: !e[building.id] }))}>
                {expanded[building.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
              <Building2 size={16} className="text-[#374151] shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-bold text-[#0f172a]">{building.name}</span>
                  <span className="text-[11px] text-[#94a3b8] font-mono">{building.code}</span>
                  <Badge active={building.isActive} />
                </div>
                <div className="text-[11px] text-[#94a3b8]">{building.floors?.length ?? 0} floors · {building.rooms?.length ?? 0} rooms</div>
              </div>
              <div className="flex items-center gap-2">
                <Btn size="sm" variant="ghost" onClick={() => openModal('floor', null, building.id)}><Plus size={11} /> Floor</Btn>
                <Btn size="sm" variant="ghost" onClick={() => openModal('room', null, { buildingId: building.id })}><Plus size={11} /> Room</Btn>
                <Toggle value={building.isActive} onChange={() => toggle('building', building)} />
                <Btn size="sm" variant="ghost" onClick={() => openModal('building', building)}><Pencil size={11} /></Btn>
                <Btn size="sm" variant="danger" onClick={() => setDelItem({ type: 'building', item: building })}><Trash2 size={11} /></Btn>
              </div>
            </div>

            {expanded[building.id] && (
              <div className="bg-[#fafafa] border-t border-[#f1f5f9] flex flex-col gap-0">
                {building.floors?.map(floor => (
                  <div key={floor.id} className="border-b border-[#f1f5f9] last:border-0">
                    <div className="flex items-center gap-3 p-[10px_20px] bg-[#fafafa]">
                      <button className="border-none bg-transparent cursor-pointer p-0 text-[#94a3b8]" onClick={() => setExpandedFloor(e => ({ ...e, [floor.id]: !e[floor.id] }))}>
                        {expandedFloor[floor.id] ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                      </button>
                      <Layers size={13} className="text-[#94a3b8]" />
                      <span className="text-[12px] font-semibold text-[#374151] flex-1">{floor.floorName} (Floor {floor.floorNumber})</span>
                      <Badge active={floor.isActive} />
                      <Toggle value={floor.isActive} onChange={() => toggle('floor', floor)} />
                      <Btn size="sm" variant="ghost" onClick={() => openModal('floor', floor)}><Pencil size={11} /></Btn>
                      <Btn size="sm" variant="danger" onClick={() => setDelItem({ type: 'floor', item: floor })}><Trash2 size={11} /></Btn>
                    </div>
                    {expandedFloor[floor.id] && (
                      <div className="px-[36px] pb-[10px] flex flex-col gap-2">
                        {building.rooms?.filter(r => r.floorId === floor.id).map(room => (
                          <RoomRow key={room.id} room={room} onEdit={() => openModal('room', room)} onDelete={() => setDelItem({ type: 'room', item: room })}
                            onToggle={() => toggle('room', room)} onRemark={() => { setRemarkModal(room); setRemarkText(room.remark || '') }} />
                        ))}
                        <button className="flex items-center gap-2 text-[12px] text-[#16a34a] font-semibold border-none bg-transparent cursor-pointer p-[4px]"
                          onClick={() => openModal('room', null, { buildingId: building.id, floorId: floor.id })}>
                          <Plus size={12} /> Add Room to this floor
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                <div className="p-[10px_20px] flex flex-col gap-2">
                  {building.rooms?.filter(r => !r.floorId).map(room => (
                    <RoomRow key={room.id} room={room} onEdit={() => openModal('room', room)} onDelete={() => setDelItem({ type: 'room', item: room })}
                      onToggle={() => toggle('room', room)} onRemark={() => { setRemarkModal(room); setRemarkText(room.remark || '') }} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ))
      )}

      {modal && (
        <Modal title={modal.item ? `Edit ${modal.type}` : `New ${modal.type}`} onClose={() => setModal(null)}>
          {modal.type === 'building' && (
            <>
              <Field label="Building Name"><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Main Building" /></Field>
              <Field label="Code"><Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="e.g. MAIN" /></Field>
            </>
          )}
          {modal.type === 'floor' && (
            <>
              <Field label="Floor Number"><Input type="number" value={form.floorNumber} onChange={e => setForm(f => ({ ...f, floorNumber: parseInt(e.target.value) || 0 }))} /></Field>
              <Field label="Floor Name"><Input value={form.floorName} onChange={e => setForm(f => ({ ...f, floorName: e.target.value }))} placeholder="e.g. Ground Floor" /></Field>
            </>
          )}
          {modal.type === 'room' && (
            <>
              <Field label="Room Number"><Input value={form.roomNumber} onChange={e => setForm(f => ({ ...f, roomNumber: e.target.value }))} placeholder="e.g. 214" /></Field>
              <Field label="Room Name"><Input value={form.roomName} onChange={e => setForm(f => ({ ...f, roomName: e.target.value }))} placeholder="e.g. Classroom 1" /></Field>
            </>
          )}
          <div className="flex gap-3 justify-end mt-1">
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn loading={saving} onClick={save}><Check size={13} /> Save</Btn>
          </div>
        </Modal>
      )}

      {remarkModal && (
        <Modal title={`Room ${remarkModal.roomNumber} — Notice`} onClose={() => { setRemarkModal(null); setRemarkText('') }}>
          <p className="text-[12px] text-[#64748b]">This notice will be pushed to all users via FCM immediately.</p>
          <Field label="Notice / Remark">
            <Textarea value={remarkText} onChange={e => setRemarkText(e.target.value)} placeholder="e.g. AC not working, Room under maintenance..." />
          </Field>
          <div className="flex gap-3 justify-end mt-1">
            {remarkModal.remark && <Btn variant="ghost" loading={saving} onClick={() => { setRemarkText(''); saveRemark() }}>Clear Notice</Btn>}
            <Btn variant="ghost" onClick={() => { setRemarkModal(null); setRemarkText('') }}>Cancel</Btn>
            <Btn variant="success" loading={saving} onClick={saveRemark}><Bell size={13} /> Save & Notify</Btn>
          </div>
        </Modal>
      )}

      {delItem && <ConfirmDelete message={`Delete this ${delItem.type}? This cannot be undone.`} onConfirm={del} onCancel={() => setDelItem(null)} loading={saving} />}
    </div>
  )
}

function RoomRow({ room, onEdit, onDelete, onToggle, onRemark }) {
  return (
    <div className="flex items-center gap-3 bg-white border border-[#f1f5f9] rounded-[9px] p-[9px_12px]">
      <DoorOpen size={13} className="text-[#94a3b8] shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[12px] font-bold text-[#0f172a]">Room {room.roomNumber}</span>
          <span className="text-[12px] text-[#374151]">{room.roomName}</span>
          <Badge active={room.isActive} />
        </div>
        {room.remark && (
          <div className="flex items-center gap-1 mt-[4px] text-[10px] text-[#d97706] bg-[#fef3c7] rounded-[5px] px-[6px] py-[2px] w-fit">
            <Bell size={9} /> {room.remark}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Btn size="sm" variant="ghost" onClick={onRemark}><Bell size={11} /></Btn>
        <Btn size="sm" variant="ghost" onClick={onEdit}><Pencil size={11} /></Btn>
        <Toggle value={room.isActive} onChange={onToggle} />
        <Btn size="sm" variant="danger" onClick={onDelete}><Trash2 size={11} /></Btn>
      </div>
    </div>
  )
}

function LFCategoryTab({ data, onRefresh }) {
  const [showCreate, setShowCreate] = useState(null)
  const [editItem, setEditItem] = useState(null)
  const [delItem, setDelItem] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'found', displayOrder: 0 })

  const found = data.filter(c => c.type === 'found')
  const lost = data.filter(c => c.type === 'lost')

  const save = async () => {
    setSaving(true)
    try {
      if (editItem) await adminAPI.updateLFCategory(editItem.id, { name: form.name, displayOrder: form.displayOrder })
      else await adminAPI.createLFCategory(form)
      setShowCreate(null); setEditItem(null); onRefresh()
    } catch (e) { alert(e?.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  const del = async () => {
    setSaving(true)
    try { await adminAPI.deleteLFCategory(delItem.id); setDelItem(null); onRefresh() }
    catch (e) { alert(e?.response?.data?.error || 'Failed') }
    finally { setSaving(false) }
  }

  const toggle = async (item) => {
    try { await adminAPI.updateLFCategory(item.id, { isActive: !item.isActive }); onRefresh() }
    catch { alert('Failed') }
  }

  const renderList = (items, type) => (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[12px] font-bold text-[#374151] uppercase tracking-[0.5px]">{type === 'found' ? 'Found Item Categories' : 'Lost Item Categories'}</span>
        <Btn size="sm" onClick={() => { setForm({ name: '', type, displayOrder: items.length }); setShowCreate(type) }}><Plus size={11} /> Add</Btn>
      </div>
      {items.length === 0 && <div className="text-[13px] text-[#94a3b8] py-4 text-center">None yet</div>}
      {items.map(item => (
        <div key={item.id} className="flex items-center gap-3 bg-white border border-[#f1f5f9] rounded-[10px] p-[10px_14px]">
          <Tag size={13} className="text-[#94a3b8]" />
          <span className="text-[13px] text-[#374151] flex-1">{item.name}</span>
          <Badge active={item.isActive} />
          <span className="text-[11px] text-[#94a3b8]">#{item.displayOrder}</span>
          <Toggle value={item.isActive} onChange={() => toggle(item)} />
          <Btn size="sm" variant="ghost" onClick={() => { setForm({ name: item.name, type: item.type, displayOrder: item.displayOrder }); setEditItem(item) }}><Pencil size={11} /></Btn>
          <Btn size="sm" variant="danger" onClick={() => setDelItem(item)}><Trash2 size={11} /></Btn>
        </div>
      ))}
    </div>
  )

  return (
    <div className="flex flex-col gap-5">
      {renderList(found, 'found')}
      <div className="border-t border-[#f1f5f9]" />
      {renderList(lost, 'lost')}

      {(showCreate || editItem) && (
        <Modal title={editItem ? 'Edit Category' : `New ${showCreate} Category`} onClose={() => { setShowCreate(null); setEditItem(null) }}>
          <Field label="Name"><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Electronics" /></Field>
          <Field label="Display Order"><Input type="number" value={form.displayOrder} onChange={e => setForm(f => ({ ...f, displayOrder: parseInt(e.target.value) || 0 }))} /></Field>
          <div className="flex gap-3 justify-end mt-1">
            <Btn variant="ghost" onClick={() => { setShowCreate(null); setEditItem(null) }}>Cancel</Btn>
            <Btn loading={saving} onClick={save}><Check size={13} /> Save</Btn>
          </div>
        </Modal>
      )}

      {delItem && <ConfirmDelete message={`Delete "${delItem.name}"?`} onConfirm={del} onCancel={() => setDelItem(null)} loading={saving} />}
    </div>
  )
}

export default function MasterDataSection({ data, loading, onRefresh }) {
  const [activeTab, setActiveTab] = useState('categories')
  const [error, setError] = useState(null)

  const load = onRefresh

useEffect(() => {
    const BASE_URL = import.meta.env.VITE_API_URL
    const es = new EventSource(`${BASE_URL}/master/stream`)
    const refresh = () => onRefresh()
    es.addEventListener('category_created', refresh)
    es.addEventListener('category_updated', refresh)
    es.addEventListener('category_deleted', refresh)
    es.addEventListener('subcategory_created', refresh)
    es.addEventListener('subcategory_updated', refresh)
    es.addEventListener('subcategory_deleted', refresh)
    es.addEventListener('building_created', refresh)
    es.addEventListener('building_updated', refresh)
    es.addEventListener('building_deleted', refresh)
    es.addEventListener('floor_created', refresh)
    es.addEventListener('floor_updated', refresh)
    es.addEventListener('floor_deleted', refresh)
    es.addEventListener('room_created', refresh)
    es.addEventListener('room_updated', refresh)
    es.addEventListener('room_deleted', refresh)
    es.addEventListener('lf_category_created', refresh)
    es.addEventListener('lf_category_updated', refresh)
    es.addEventListener('lf_category_deleted', refresh)
    return () => es.close()
  }, [load])

  const tabs = [
    { key: 'categories', label: 'Categories & Sub-issues', icon: Tag },
    { key: 'buildings', label: 'Buildings, Floors & Rooms', icon: Building2 },
    { key: 'lfcategories', label: 'Lost & Found Categories', icon: Layers },
  ]

  return (
    <div>
      <SectionHeader title="Master Data Management" subtitle="Manage all configurable business data — changes reflect instantly across the app" />

      <div className="flex gap-2 mb-5 flex-wrap">
        {tabs.map(tab => {
          const Icon = tab.icon
          return (
            <button key={tab.key}
              className={`flex items-center gap-2 px-4 py-[9px] rounded-[9px] border-[1.5px] text-[13px] font-semibold cursor-pointer transition-all ${activeTab === tab.key ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-white text-[#64748b] border-[#e2e8f0] hover:border-[#0f172a]'}`}
              onClick={() => setActiveTab(tab.key)}>
              <Icon size={14} />{tab.label}
            </button>
          )
        })}
      </div>

      <div className="bg-white rounded-[16px] border border-[#f0f0f0] p-[20px] shadow-[0_1px_4px_rgba(0,0,0,0.04)] min-h-[300px]">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-[#94a3b8]" /></div>
        ) : error ? (
          <div className="text-center py-12 text-[#dc2626] text-[14px]">{error}</div>
        ) : (
          <>
            {activeTab === 'categories' && <CategoryTab data={data?.categories ?? []} onRefresh={load} />}
            {activeTab === 'buildings' && <BuildingsTab data={data?.buildings ?? []} onRefresh={load} />}
            {activeTab === 'lfcategories' && <LFCategoryTab data={data?.lfCategories ?? []} onRefresh={load} />}
          </>
        )}
      </div>
    </div>
  )
}