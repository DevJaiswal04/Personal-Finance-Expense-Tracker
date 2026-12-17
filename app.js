/* SpendWise — Personal Finance & Expense Tracker
   Vanilla JavaScript; data is stored locally in this browser. */
"use strict";

const STORAGE_KEY = "spendwise_transactions_v2";
const BUDGET_KEY = "spendwise_budgets_v2";
const GOAL_KEY = "spendwise_savings_goal_v1";
const categories = {
  expense: ["Food & Dining","Transport","Shopping","Bills & Utilities","Entertainment","Health","Education","Travel","Other"],
  income: ["Salary","Freelance","Business","Investments","Gift","Other"]
};
const categoryIcons = {"Food & Dining":"🍽️","Transport":"🚗","Shopping":"🛍️","Bills & Utilities":"💡","Entertainment":"🎬","Health":"💊","Education":"📚","Travel":"✈️","Other":"✦","Salary":"💼","Freelance":"💻","Business":"🏢","Investments":"📈","Gift":"🎁"};
const categoryColors = ["#7569e8","#31ad88","#f1a75a","#e47d91","#68a9d9","#a68ad9","#d4b45b","#69b5b0","#a0a0b4"];
const $ = id => document.getElementById(id);
const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const safeLoad = (key, fallback) => {
  try { const parsed = JSON.parse(localStorage.getItem(key)); return parsed ?? fallback; }
  catch { return fallback; }
};
let transactions = safeLoad(STORAGE_KEY, []).filter(t =>
  t && typeof t.description === "string" && Number.isFinite(Number(t.amount)) &&
  Number(t.amount) > 0 && /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
  ["income","expense"].includes(t.type)
).map(t => ({...t, amount:Number(t.amount), createdAt:Number(t.createdAt)||Date.now()}));
let budgets = safeLoad(BUDGET_KEY, {});
let savingsGoal = Math.max(1, Number(safeLoad(GOAL_KEY, 50000)) || 50000);
let selectedMonth = todayLocal().slice(0,7);
let editingId = null;

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
    localStorage.setItem(GOAL_KEY, JSON.stringify(savingsGoal));
  } catch (error) {
    alert("Your browser could not save this data. Check available storage space or browser privacy settings.");
    console.error(error);
  }
}
function money(value) {
  return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(Number(value)||0);
}
function monthTransactions() { return transactions.filter(t => t.date.slice(0,7) === selectedMonth); }
function getBudget() { return Math.max(0,Number(budgets[selectedMonth] ?? 20000)); }
function netBalance(items=transactions) { return items.reduce((s,t)=>s+(t.type==="income"?t.amount:-t.amount),0); }
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function render() {
  const month=monthTransactions();
  const income=month.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const expense=month.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  const savings=income-expense;
  $("totalBalance").textContent=money(netBalance());
  $("totalIncome").textContent=money(income);
  $("totalExpense").textContent=money(expense);
  $("totalSavings").textContent=money(savings);
  $("savingsRate").textContent=`${income?Math.round(savings/income*100):0}% savings rate`;
  renderBudget(expense);
  renderCategories(month,expense);
  renderTransactions();
  renderGoal();
  renderTrend();
}
function renderBudget(expense) {
  const limit=getBudget(), percent=limit>0?Math.round(expense/limit*100):(expense>0?100:0);
  $("budgetLimit").textContent=money(limit);
  $("budgetSpent").textContent=money(expense);
  $("budgetRemaining").textContent=money(Math.max(0,limit-expense));
  $("budgetPercent").textContent=`${percent}%`;
  $("budgetProgress").style.width=`${Math.min(percent,100)}%`;
  $("budgetRing").style.background=`conic-gradient(${percent>100?"#e16b78":"#7064e8"} ${Math.min(percent,100)*3.6}deg,#eeeefa 0deg)`;
  $("budgetNote").textContent=percent>100?`You've exceeded your budget by ${money(expense-limit)}. Review your spending.`:percent>=80?"You're close to your monthly limit. Spend mindfully.":"You're doing great. Keep an eye on your spending.";
}
function renderCategories(month,totalExpense) {
  const sums={};
  month.filter(t=>t.type==="expense").forEach(t=>sums[t.category]=(sums[t.category]||0)+t.amount);
  const entries=Object.entries(sums).sort((a,b)=>b[1]-a[1]);
  $("categoryBreakdown").innerHTML=entries.length?entries.map(([name,value],i)=>`
    <div class="category-row"><div class="category-info"><span class="category-emoji">${categoryIcons[name]||"✦"}</span>${escapeHTML(name)}</div>
    <div class="category-value">${money(value)} <span class="muted">(${totalExpense?Math.round(value/totalExpense*100):0}%)</span></div>
    <div class="category-track"><div class="category-fill" style="width:${totalExpense?value/totalExpense*100:0}%;background:${categoryColors[i%categoryColors.length]}"></div></div></div>`).join(""):'<div class="empty-state">Add expenses to see your category report.</div>';
}
function renderTransactions() {
  const type=$("typeFilter").value, category=$("categoryFilter").value;
  const query=$("searchTransactions").value.trim().toLowerCase();
  const rows=monthTransactions().filter(t=>(type==="all"||t.type===type)&&(category==="all"||t.category===category)&&
    (!query||`${t.description} ${t.category} ${t.type}`.toLowerCase().includes(query)))
    .sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt);
  $("transactionRows").innerHTML=rows.map(t=>`<tr>
    <td><div class="transaction-name"><span class="transaction-symbol">${categoryIcons[t.category]||"✦"}</span>${escapeHTML(t.description)}</div></td>
    <td>${escapeHTML(t.category)}</td>
    <td>${new Date(`${t.date}T12:00:00`).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</td>
    <td><span class="type-tag ${t.type}">${t.type}</span></td>
    <td class="right ${t.type==="income"?"positive":"negative"}">${t.type==="income"?"+":"−"}${money(t.amount)}</td>
    <td class="right action-cell"><button class="delete-btn edit-btn" data-edit="${escapeHTML(t.id)}" aria-label="Edit ${escapeHTML(t.description)}" title="Edit">✎</button>
    <button class="delete-btn" data-delete="${escapeHTML(t.id)}" aria-label="Delete ${escapeHTML(t.description)}" title="Delete">×</button></td></tr>`).join("");
  $("transactionEmpty").classList.toggle("hidden",rows.length>0);
  $("transactionRows").querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deleteTransaction(b.dataset.delete)));
  $("transactionRows").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editTransaction(b.dataset.edit)));
}
function populateCategories(type,selected) {
  const values=categories[type];
  $("category").innerHTML=values.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  if(selected&&values.includes(selected)) $("category").value=selected;
}
function populateCategoryFilter() {
  const current=$("categoryFilter").value||"all";
  const values=[...new Set(transactions.filter(t=>t.date.slice(0,7)===selectedMonth).map(t=>t.category))].sort();
  $("categoryFilter").innerHTML='<option value="all">All categories</option>'+values.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  $("categoryFilter").value=values.includes(current)?current:"all";
}
function openTransaction() {
  editingId=null; $("transactionForm").reset(); $("dialogTitle").textContent="Add transaction";
  $("date").value=todayLocal();
  document.querySelector('input[name="transactionType"][value="expense"]').checked=true;
  populateCategories("expense"); $("formError").textContent="";
  $("transactionDialog").showModal(); $("description").focus();
}
function editTransaction(id) {
  const t=transactions.find(x=>x.id===id); if(!t)return;
  editingId=id; $("transactionForm").reset(); $("dialogTitle").textContent="Edit transaction";
  document.querySelector(`input[name="transactionType"][value="${t.type}"]`).checked=true;
  $("description").value=t.description; $("amount").value=t.amount; $("date").value=t.date;
  populateCategories(t.type,t.category); $("formError").textContent="";
  $("transactionDialog").showModal(); $("description").focus();
}
function deleteTransaction(id) {
  if(confirm("Delete this transaction? This cannot be undone.")) {
    transactions=transactions.filter(t=>t.id!==id); save(); populateCategoryFilter(); render();
  }
}
$("openAdd").addEventListener("click",openTransaction);
$("closeTransaction").addEventListener("click",()=>$("transactionDialog").close());
$("cancelTransaction").addEventListener("click",()=>$("transactionDialog").close());
document.querySelectorAll('input[name="transactionType"]').forEach(r=>r.addEventListener("change",e=>populateCategories(e.target.value)));
$("transactionForm").addEventListener("submit",e=>{
  e.preventDefault();
  const description=$("description").value.trim(), amount=Number($("amount").value), date=$("date").value;
  const type=document.querySelector('input[name="transactionType"]:checked').value, category=$("category").value;
  if(!description||description.length>50||!Number.isFinite(amount)||amount<=0||!date||date>todayLocal()) {
    $("formError").textContent=date>todayLocal()?"Future-dated transactions are not supported yet.":"Enter a description, a positive amount and a valid date."; return;
  }
  const record={id:editingId||((crypto.randomUUID&&crypto.randomUUID())||String(Date.now())),description,amount,date,type,category,createdAt:Date.now()};
  if(editingId) transactions=transactions.map(t=>t.id===editingId?record:t); else transactions.push(record);
  save(); $("transactionDialog").close(); selectedMonth=date.slice(0,7); $("monthFilter").value=selectedMonth;
  populateCategoryFilter(); render();
});
$("monthFilter").value=selectedMonth;
$("monthFilter").addEventListener("change",e=>{selectedMonth=e.target.value||todayLocal().slice(0,7);populateCategoryFilter();render();});
$("typeFilter").addEventListener("change",renderTransactions);
$("categoryFilter").addEventListener("change",renderTransactions);
$("searchTransactions").addEventListener("input",renderTransactions);
$("clearFilters").addEventListener("click",()=>{$("typeFilter").value="all";$("categoryFilter").value="all";$("searchTransactions").value="";renderTransactions();});
$("editBudget").addEventListener("click",()=>{$("budgetInput").value=getBudget();$("budgetDialog").showModal();});
$("closeBudget").addEventListener("click",()=>$("budgetDialog").close());
$("cancelBudget").addEventListener("click",()=>$("budgetDialog").close());
$("budgetForm").addEventListener("submit",e=>{e.preventDefault();const value=Number($("budgetInput").value);if(!Number.isFinite(value)||value<0)return;budgets[selectedMonth]=value;save();$("budgetDialog").close();render();});
function renderGoal() {
  const saved=Math.max(0,netBalance()), pct=Math.round(saved/savingsGoal*100);
  $("goalTarget").textContent=money(savingsGoal); $("goalSaved").textContent=money(saved);
  $("goalRemaining").textContent=money(Math.max(0,savingsGoal-saved)); $("goalPercent").textContent=`${pct}%`;
  $("goalProgress").style.width=`${Math.min(100,pct)}%`;
  $("goalNote").textContent=pct>=100?"Congratulations — you've reached your savings target!":"Keep recording your finances to track progress toward your goal.";
}
$("editGoal").addEventListener("click",()=>{$("goalInput").value=savingsGoal;$("goalDialog").showModal();});
$("closeGoal").addEventListener("click",()=>$("goalDialog").close());
$("cancelGoal").addEventListener("click",()=>$("goalDialog").close());
$("goalForm").addEventListener("submit",e=>{e.preventDefault();const value=Number($("goalInput").value);if(!Number.isFinite(value)||value<=0)return;savingsGoal=value;save();$("goalDialog").close();renderGoal();});
function renderTrend() {
  const canvas=$("trendChart"),ctx=canvas.getContext("2d");
  const width=canvas.clientWidth||500,height=190,dpr=window.devicePixelRatio||1;
  canvas.width=width*dpr;canvas.height=height*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,width,height);
  const base=new Date(`${selectedMonth}-01T12:00:00`);
  const points=[];
  for(let i=5;i>=0;i--){
    const d=new Date(base.getFullYear(),base.getMonth()-i,1);
    const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
    const list=transactions.filter(t=>t.date.slice(0,7)===key);
    points.push({label:d.toLocaleDateString("en-IN",{month:"short"}),income:list.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0),expense:list.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0)});
  }
  const max=Math.max(1,...points.flatMap(p=>[p.income,p.expense]))*1.15;
  const left=12,right=width-8,top=12,bottom=height-28,plotH=bottom-top,groupW=(right-left)/points.length;
  ctx.font="10px DM Sans, sans-serif";ctx.textAlign="center";
  for(let g=0;g<4;g++){const y=top+plotH*g/3;ctx.strokeStyle="#eeeeF4";ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();}
  points.forEach((p,i)=>{
    const center=left+groupW*(i+.5),barW=Math.min(17,groupW*.25);
    const ih=p.income/max*plotH,eh=p.expense/max*plotH;
    ctx.fillStyle="#31ad88";ctx.fillRect(center-barW-2,bottom-ih,barW,ih);
    ctx.fillStyle="#7569e8";ctx.fillRect(center+2,bottom-eh,barW,eh);
    ctx.fillStyle="#8c8c9c";ctx.fillText(p.label,center,height-8);
  });
}
$("exportCsv").addEventListener("click",()=>{
  const rows=monthTransactions().slice().sort((a,b)=>a.date.localeCompare(b.date));
  if(!rows.length){alert("There are no transactions in the selected month to export.");return;}
  const quote=v=>`"${String(v??"").replace(/"/g,'""')}"`;
  const csv=[["Date","Description","Type","Category","Amount (INR)"],...rows.map(t=>[t.date,t.description,t.type,t.category,t.amount])]
    .map(row=>row.map(quote).join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=`spendwise-transactions-${selectedMonth}.csv`;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
});
$("todayLabel").textContent=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).toUpperCase();
window.addEventListener("resize",()=>renderTrend());
populateCategories("expense");populateCategoryFilter();render();
