// Month-level precision: LinkedIn dates do not include exact days.
export function formatTenure(start,now=new Date()){
 const m=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(start);
 if(!m||!(now instanceof Date)||Number.isNaN(now.getTime()))return 'Experience';
 const n=Math.max(0,(now.getFullYear()-Number(m[1]))*12+now.getMonth()+1-Number(m[2]));
 const y=Math.floor(n/12),months=n%12;
 return [y?y+' '+(y===1?'yr':'yrs'):'',months?months+' '+(months===1?'mo':'mos'):''].filter(Boolean).join(' ')||'Less than 1 mo';
}
