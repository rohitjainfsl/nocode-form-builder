let htmltags = document.querySelectorAll(".ul-tags a");
let rightbaar = document.querySelector(".rightbaar");
let form = document.createElement("form");

htmltags.forEach((tags) => {
  tags.addEventListener("click", (e) => {
    e.preventDefault();
    let type = tags.dataset.type;
    if (type === "input") {
      let names = document.createElement("div");
      names.classList.add("names");
      names.innerHTML = `<label> Name: <input type="text"></label>`;

      form.append(names);
      console.log(names);
      
    }
    if (type === "radio") {
      let genders = document.createElement("div");
      genders.classList.add("genders");
      genders.innerHTML = `<label> Gender: <input type="radio" name="gender"> Male</label>
            <label> <input type="radio" name="gender"> Female</label>
            <label> <input type="radio" name="gender"> Others</label>`;

      form.append(genders);
    }
    if (type === "email") {
      let email = document.createElement("div");
      email.classList.add("email");
      email.innerHTML = `<label> Email: <input type ="email"></label>`;

      form.append(email);
    }
    if (type === "number") {
      let number = document.createElement("div");
      number.classList.add("number");
      number.innerHTML = `<label> Phone No: <input type ="number"></label>`;

      form.append(number);
    }
    if (type === "dob") {
      let dob = document.createElement("div");
      dob.classList.add("dob");
      dob.innerHTML = `<label> DOB: <input type ="date"></label>`;

      form.append(dob);
    }
    if (type === "age") {
      let age = document.createElement("div");
      age.classList.add("age");
      age.innerHTML = `<label> AGE: <input type ="number"></label>`;

      form.append(age);
    }
    if (type === "button") {
      let submit = document.createElement("button");
      submit.classList.add("submitbtn");
      submit.innerHTML = "Submit";

      form.append(submit);
    }
  });
});
rightbaar.append(form);
