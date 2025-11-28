class Expense{
  constructor(description , amount,category,date) {
    this.id = Date.now() + Math.random()
    this.description = description,
    this.amount = amount,
    this.category = category,
    this.date = date;
  }
}

class command{
  execute(){}
  undo(){}
}
class ExpenseManager{
  #expense = [];
  #undo = [];
  #redo = [];
  constructor() {
    this.loadlocalstorage();
  }

  addexpenses(description , amount,category,date){
    let expense = new Expense(description , amount,category,date);
    this.#expense.push(expense);
    return expense
  }

  deleteExpense(Id){
    this.#expense = this.#expense.filter(f => f.id !== Id);
  }

  totalExpenseAmt(){
    return this.#expense.reduce((sum , amt) => sum + amt.amount,0);
  }

  foodcatAmt(){
    return this.#expense.filter(f => f.category === "food")
    .reduce((sum, f) => sum + f.amount , 0)
  }

  groceriescatAmt(){
    return this.#expense.filter(f => f.category === "groceries")
    .reduce((sum, f) => sum + f.amount , 0)
  }
  entertainmentcatAmt(){
    return this.#expense.filter(f => f.category === "entertainment")
    .reduce((sum, f) => sum + f.amount , 0)
  }
  rentcatAmt(){
    return this.#expense.filter(f => f.category === "rent")
    .reduce((sum, f) => sum + f.amount , 0)
  }
  shoppingcatAmt(){
    return this.#expense.filter(f => f.category === "shopping")
    .reduce((sum, f) => sum + f.amount , 0)
  }
  healthcarecatAmt(){
    return this.#expense.filter(f => f.category === "healthcare")
    .reduce((sum, f) => sum + f.amount , 0)
  }

  expenseLength(){
    return this.#expense.length
  }

  getExpense(){return [...this.#expense]};

  executecommand(cmd){
    cmd.execute();
    this.#undo.push(cmd);
    this.#redo = [];
    this.savelocalStorage();
  }

  undo(){
    if(this.#undo.length === 0)return;
    const cmd = this.#undo.pop();
    cmd.undo();
    this.#redo.push(cmd);
    this.savelocalStorage()
  }

  redo(){
    if(this.#redo.length === 0)return;
    let cmd = this.#redo.pop();
    cmd.execute();
    this.#undo.push(cmd)
    this.savelocalStorage();
  }

  addrestoredExpenses(expense){
    this.#expense.push(expense)
  }

  canundo(){return this.#undo.length > 0;}
  canredo(){return this.#redo.length > 0};

  canUndo(){return this.canundo()};
  canRedo(){return this.canredo()};



  savelocalStorage(){
    localStorage.setItem('expense' , JSON.stringify(this.#expense))
  }

 loadlocalstorage() {
  let data = localStorage.getItem("expense");
  if (!data) return;

  this.#expense = JSON.parse(data).map(e => {
    const item = new Expense(e.description, e.amount, e.category, e.date);
    item.id = e.id;  
    return item;
  });
}

}

class AddexpenseCommand extends command{
  constructor(manager,description , amount,category,date) {
    super();
    this.manager = manager;
    this.description = description;
    this.amount = amount;
    this.category= category;
    this.date = date;
    this.createdexpense = null;
  }


  execute(){
    this.createdexpense = this.manager.addexpenses(
      this.description,
      this.amount,
      this.category,
      this.date
    );
  }

  undo(){
    if(this.createdexpense){
      this.manager.deleteExpense(this.createdexpense.id);
    }
  }
}

class Deleteexpensecommand extends command{
  constructor(manager , expenseId) {
    super();
    this.manager = manager
    this.expenseId = expenseId
    this.backupexpense = null;
  }

  execute(){
    this.backupexpense = this.manager.getExpense().find(t => t.id === this.expenseId);
    this.manager.deleteExpense(this.expenseId);
  }

  undo(){
    if(this.backupexpense){
      this.manager.addrestoredExpenses(this.backupexpense)
      this.backupexpense = null;
    }
  }
}

class Editexpensecommand extends command{
  constructor(manager , expenseId , newdescription,newamount,newcategory,newdate) {
    super();
    this.manager = manager;
    this.expenseId = expenseId

    const expense = manager.getExpense().find(t => t.id === expenseId);

    this.olddescription = expense.description;
    this.oldamount = expense.amount;
    this.oldcategory = expense.category;
    this.olddate = expense.date;

    this.newdescription = newdescription;
    this.newamount = newamount;
    this.newcategory = newcategory;
    this.newdate = newdate;
  }


  execute(){
    const expense = this.manager.getExpense().find(t => t.id === this.expenseId)
    if(!expense)return;

    expense.description = this.newdescription;
    expense.amount = this.newamount;
    expense.category = this.newcategory;
    expense.date = this.newdate;
  }

  undo(){
    const expense = this.manager.getExpense().find(t => t.id === this.expenseId);
    if(!expense)return;

    expense.description = this.olddescription;
    expense.amount = this.oldamount;
    expense.category = this.oldcategory;
    expense.date = this.olddate;
  }
}
class UIRenderer{
  constructor(manager) {
    this.manager = manager
  }


  renderExpenseList(){
    let expenseList = document.getElementById("expenseList");
    let expenses = this.manager.getExpense();

    expenseList.innerHTML = expenses.map(expense => `
      <div class="expenselist2">
      <div class="expense1">
      <h2>${expense.description}</h2>
      <p class="listCategory-${expense.category}">${expense.category}</p>
      <p class="listdate">📅${expense.date}</p>
      </div>
      <div class="expense2">
      <h2>$${expense.amount.toFixed(2)}</h2>
      <span data-id="${expense.id}" class="material-icons removeIcon delete-Btn">delete</span>
      <span data-id="${expense.id}" class="material-icons editIcon edit-Btn">edit</span>
      </div>
      </div>
      `).join('')
  }


  rendertotalAmts(){
    let length = document.getElementById("totalexp")
    let total = document.getElementById("totalAmount");
    let food = document.querySelector(".foodamt");
    let groceries = document.querySelector(".groamt");
    let enter = document.querySelector(".enteramt");
    let shopping = document.querySelector(".shopamt");
    let rent = document.querySelector(".rentamt");
    let health = document.querySelector(".healthamt");

    let totallength = this.manager.expenseLength();
    let totalamt = this.manager.totalExpenseAmt();
    let foodamt = this.manager.foodcatAmt();
    let groamt = this.manager.groceriescatAmt();
    let enteramt = this.manager.entertainmentcatAmt();
    let shopamt = this.manager.shoppingcatAmt();
    let rentamt = this.manager.rentcatAmt();
    let healthamt = this.manager.healthcarecatAmt();

    length.textContent = `${totallength} total Transactions`;
    total.textContent = `$${totalamt.toFixed(2)}`;
    food.textContent = `$${foodamt.toFixed(2)}`;
    groceries.textContent = `$${groamt.toFixed(2)}`;
    enter.textContent = `$${enteramt.toFixed(2)}`;
    shopping.textContent = `$${shopamt.toFixed(2)}`;
    rent.textContent = `$${rentamt.toFixed(2)}`;
    health.textContent = `$${healthamt.toFixed(2)}`;
  }

  updateUndoRedoButton(){
    const undoBtn = document.querySelector('[data-filter="undo"]');
    const redoBtn = document.querySelector('[data-filter="redo"]')

    if(this.manager.canUndo()){
      undoBtn.classList.add('active')
      undoBtn.disabled = false;
    } else{
      undoBtn.classList.remove('active')
      undoBtn.disabled = true
    } 

     if(this.manager.canRedo()){
      redoBtn.classList.add('active')
      redoBtn.disabled = false;
    } else{
      redoBtn.classList.remove('active')
      redoBtn.disabled = true
    } 
  }

  renderAll(){
    this.renderExpenseList();
    this.rendertotalAmts();
  }
}
class App{
  constructor() {
    this.manager = new ExpenseManager()
    this.renderer = new UIRenderer(this.manager);
    this.renderer.renderAll();
    this.saveEventlistner();
  }

  saveEventlistner(){
    let expenseAddBox = document.querySelector(".expenseAddBox");
    document.getElementById("showexpBtn").addEventListener("click" , () => {
      if(expenseAddBox.style.display === "block"){
        expenseAddBox.style.display = "none"
      } else{
        expenseAddBox.style.display = "block"
      }
    })
    document.getElementById("AddExpensesBtn").addEventListener("click" , () => {
      let input1 = document.getElementById("DescriptionInp");
      let input2 = document.getElementById("amountInp");
      let input3 = document.getElementById("categoryselect");
      let input4 = document.getElementById("dateInp");

      let description = input1.value.trim();
      let amount = parseFloat(input2.value);
      let category = input3.value;
      let date = input4.value;
      
      if(!description || amount <= 0){
        alert('please fill the info properly')
        return
      }
      
    if(this.EditingexpenseId){
      this.manager.executecommand(
        new Editexpensecommand(
          this.manager,
          this.EditingexpenseId,
          description,
          amount,
          category,
          date
        )
      );
      this.EditingexpenseId = null;
      document.getElementById('AddExpensesBtn').textContent = 'Add Task';
    } else{
      this.manager.executecommand(
        new AddexpenseCommand(
          this.manager,
          description,
          amount,
          category,
          date
        )
      );
    }
      input1.value = "";
      input2.value = "";
      input4.value = ''
      expenseAddBox.style.display = "none"
      this.renderer.renderExpenseList();
      this.renderer.rendertotalAmts();
      this.manager.savelocalStorage();
    })

    document.getElementById("expenseList").addEventListener("click" , (e) => {
      if(e.target.classList.contains('delete-Btn')){
        let id = parseFloat(e.target.dataset.id);
        this.manager.executecommand(
          new Deleteexpensecommand(this.manager , id)
        );
        this.renderer.renderAll();
        this.manager.savelocalStorage();
      }

      if(e.target.classList.contains('edit-Btn')){
        let id = parseFloat(e.target.parentElement.querySelector(".removeIcon").dataset.id);
        const expense = this.manager.getExpense().find(t => t.id === id);
        if(!expense)return;

        this.EditingexpenseId = id;

       document.getElementById("DescriptionInp").value = expense.description
       document.getElementById("amountInp").value = expense.amount
       document.getElementById("categoryselect").value = expense.category
       document.getElementById("dateInp").value = expense.date;

       document.querySelector(".expenseAddBox").style.display = "block";
      document.getElementById("AddExpensesBtn").textContent = "Save Changes";
      return;
      }
    })

    document.querySelector("[data-filter='undo']").addEventListener("click", () => {
      this.manager.undo();
      this.renderer.renderExpenseList();
      this.renderer.rendertotalAmts()
      this.renderer.updateUndoRedoButton();
    })

      document.querySelector("[data-filter='redo']").addEventListener("click", () => {
      this.manager.redo();
      this.renderer.renderExpenseList();
            this.renderer.rendertotalAmts()
      this.renderer.updateUndoRedoButton();
  })

}
}
let app = new App();