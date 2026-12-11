import type { CollectionConfig } from 'payload'
import { isSuperAdmin } from '../lib/access'

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: { useAsTitle: 'name', defaultColumns: ['name','email','date','timeSlot','timezone','status','createdAt'] },
  access: {
    create: ({ req }) => Boolean(req.user),
    read: ({ req }) => Boolean(req.user) ? (isSuperAdmin({ req }) ? true : { email: { equals: (req.user as { email?: string } | null)?.email || '__none__' } }) : false,
    update: ({ req }) => isSuperAdmin({ req }),
    delete: ({ req }) => isSuperAdmin({ req }),
  },
  fields: [
    { name:'name', type:'text', required:true },
    { name:'email', type:'email', required:true },
    { name:'phone', type:'text' },
    { name:'date', type:'text', required:true, label:'Requested date' },
    { name:'timeSlot', type:'text', required:true, label:'Requested time slot' },
    { name:'timezone', type:'text', required:true },
    { name:'mandate', type:'textarea', label:'Mandate / agenda' },
    { name:'status', type:'select', defaultValue:'requested', options:[{label:'Requested',value:'requested'},{label:'Confirmed',value:'confirmed'},{label:'Cancelled',value:'cancelled'},{label:'Completed',value:'completed'}], admin:{ position:'sidebar' }, access: { update: ({req})=>isSuperAdmin({req}), create: ()=>false } },
    { name:'source', type:'text', defaultValue:'website-calendar' },
  ],
  hooks: { beforeChange: [ ({data,req,operation})=>{ if(operation==='create'&&req.user&&data){ const u=req.user as {name?:string;email?:string}; data.name=data.name||u.name||u.email||'Executive'; data.email=data.email||u.email||''; } return data } ] },
}
