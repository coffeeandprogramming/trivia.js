const persons = [
    {
        name: "Alice",
        dob: new Date(2001, 3, 4),
        height: 165,
        weight: 68
    },
    {
        name: "Robert",
        dob: new Date(1997, 0, 31),
        height: 170,
        weight: 88
    },
    {
        name: "Charles",
        dob: new Date(1978, 9, 15),
        height: 188,
        weight: 102
    },
    {
        name: "Lucía",
        dob: new Date(1955, 7, 7),
        height: 155,
        weight: 61
    },
    {
        name: "Peter",
        dob: new Date(1988, 2, 9),
        height: 165,
        weight: 99
    },
    {
        name: "Lucas",
        dob: new Date(1910, 11, 4),
        height: 172,
        weight: 75
    }
]

const MILLIS_IN_A_YEAR = 365 * 24 * 60 * 60 * 1000;

const imc = person => person.weight / Math.pow(person.height / 100, 2);
const age = person => Math.floor((new Date().getTime() - person.dob.getTime()) / MILLIS_IN_A_YEAR);

function toMap(map, person) {
    map[person.name] = age(person);
    return map;
}

const {alice, bob, charly, lucy, peter, luke} = persons
console.log(alice.name);

//1. Implemente una función que devuelva un arreglo con los nombres de las personas 
// con un IMC mayor a 25.
const point1 = persons.filter(p => imc(p) > 25);

// 2. Implemente una función que devuelva un arreglo de las edades de las personas 
// indexado por el nombre de cada una. (Por ejemplo algo de la forma ["Bobby": 22, "Mark": 36]).
const point2 = persons.reduce(toMap, {});

// 3. Implemente una función que devuelva un arreglo con el IMC de los mayores de 40.
const point3 = persons.filter(p => age(p) > 40).map(imc);

// 4. Implemente una función que devuelva el IMC promedio de todas las personas.
const point4 = persons.map(imc).reduce((acum, value) => acum + value, 0) / persons.length;

// 5. Implemente una función que devuelva a la persona más joven.
const point5 = persons.reduce((acum, value) => acum.dob > value.dob ? acum : value);

// 6. Implemente una función que devuelva un arreglo de personas ordenado por estatura.
const point6 = persons.sort((left, right) => right.height - left.height);

//console.log('IMC >  25: ' + point1.map(p => p.name));
//console.log('Edad de cada uno: ' + Object.entries(point2).map(e => e[0] + ':' + e[1]+' ').reduce((a,b) => a.concat(b)));
//console.log('IMC de los mayores de 40: ' + point3);
//console.log('IMC promedio: ' + point4);
//console.log('El más joven: ' + point5.name);
//console.log('Del más alto al más bajo: ' + point6.map(p => p.name));

function reduce(array, binaryOperation, initialValue) {
    if (array.length == 0) {
        return initialValue;
    }
    return reduce(array.slice(1), binaryOperation, binaryOperation(initialValue, array[0]));
}

//console.log((9 * 10) / 2 === reduce([1, 2, 3, 4, 5, 6, 7, 8, 9], (a, b) => a + b, 0));



const point2bis = reduce(persons, toMap, {});
//console.log('Edad de cada uno: ' + Object.entries(point2bis).map(e => e[0] + ':' + e[1]+' ').reduce((a,b) => a.concat(b)));