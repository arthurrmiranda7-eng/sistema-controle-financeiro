// ELEMENTOS
const form = document.getElementById("form-transacao");
const lista = document.getElementById("transacoes");
const saldo = document.getElementById("valor-saldo");
const valorCofre = document.getElementById("valor-cofre");

const filtroMes = document.getElementById("filtro-mes");
const filtroAno = document.getElementById("filtro-ano");
const filtroTipo = document.getElementById("filtro-tipo");
const filtroCategoria = document.getElementById("filtro-categoria");

const cardCofre = document.getElementById("card-cofre");
const modalCofre = document.getElementById("modal-cofre");
const inputCofre = document.getElementById("input-cofre");
const btnAdicionarCofre = document.getElementById("btn-adicionar-cofre");
const btnRetirarCofre = document.getElementById("btn-retirar-cofre");
const btnFecharCofre = document.getElementById("btn-fechar-cofre");
const erroCofre = document.getElementById("erro-cofre");

const olhinho = document.getElementById("olhinho"); // ícone do header

const cardInvestimento = document.getElementById("card-investimentos");
const valorInvestidoEl = document.getElementById("valor-investido");
const rendimentoInvestimentoEl = document.getElementById("rendimento-investimento");
const modalInvestimento = document.getElementById("modal-investimento");
const btnConfirmarInvestimento = document.getElementById("confirmarInvestimento");
const btnRetirarInvestimento = document.getElementById("retirarInvestimento");
const btnCancelarInvestimento = document.getElementById("cancelarInvestimento");
const inputInvestimento = document.getElementById("valorInvestimento");
const tipoInvestimentoSelect = document.getElementById("tipoInvestimento");
const taxaInvestimentoInput = document.getElementById("taxaInvestimento");
const tempoInvestimentoEl = document.getElementById("tempo-investimento");

let transacoes = [];
let saldoCofre = 0;
let graficoPizza = null;
let graficoBarras = null;
let ocultarSaldos = false; // estado do olhinho
let investimento = {
	valor: 0,
	tipo: "cdb",
	taxa: 0,
	dataInicio: null
};

//  CARREGAR LOCALSTORAGE
function carregarLocalStorage() {
    const data = localStorage.getItem("transacoes");
    const cofre = localStorage.getItem("saldoCofre");
    const estadoOlho = localStorage.getItem("ocultarSaldos");

    if (data) transacoes = JSON.parse(data).map(t => ({ ...t, data: new Date(t.data) }));
    if (cofre) saldoCofre = Number(cofre);
    if (estadoOlho) ocultarSaldos = JSON.parse(estadoOlho);

    const investimentoSalvo = localStorage.getItem("investimento");
    if (investimentoSalvo) investimento = JSON.parse(investimentoSalvo);
}
carregarLocalStorage();

carregarAnosFiltro();

//  SALVAR LOCALSTORAGE
function salvarLocalStorage() {
    localStorage.setItem("transacoes", JSON.stringify(transacoes));
    localStorage.setItem("saldoCofre", saldoCofre);
    localStorage.setItem("ocultarSaldos", JSON.stringify(ocultarSaldos));
    localStorage.setItem("investimento", JSON.stringify(investimento));
}


// CARREGAR ANOS
function carregarAnosFiltro() {
	const anos = [...new Set(transacoes.map(t => t.data.getFullYear()))].sort();
	filtroAno.innerHTML = '<option value="">Todos os anos</option>';

	anos.forEach(ano => {
		const option = document.createElement("option");
		option.value = ano;
		option.textContent = ano;
		filtroAno.appendChild(option);
	});
}

// CALCULAR SALDOS
function calcularSaldoDisponivel() {
    let total = 0;
    transacoes.forEach(t => total += t.tipo === "entrada" ? t.valor : -t.valor);
    return total - saldoCofre;
}

function calcularSaldoDashboard() {
    let total = 0;
    transacoes.forEach(t => total += t.tipo === "entrada" ? t.valor : -t.valor);
    return total;
}

// ATUALIZAR SALDOS E COFRE
function atualizarSaldo() {
    saldo.textContent = ocultarSaldos ? "R$ ••••" : "R$ " + calcularSaldoDisponivel().toFixed(2);
    valorCofre.textContent = ocultarSaldos ? "R$ •••• guardados" : "R$ " + saldoCofre.toFixed(2) + " guardados";
    document.getElementById("dash-saldo").textContent = ocultarSaldos ? "R$ ••••" : "R$ " + calcularSaldoDashboard().toFixed(2);

    // relatório mensal
    const entradas = document.getElementById("relatorio-entradas");
    const saidas = document.getElementById("relatorio-saidas");
    const saldoRel = document.getElementById("relatorio-saldo");
}


function calcularRendimento() {
    if (!investimento.dataInicio) return 0;

    const dias = calcularDiasInvestidos();
    if (dias <= 0) return 0;

    const taxaDiaria = investimento.taxa / 30;
    return investimento.valor * taxaDiaria * dias;
}

function retirarInvestimento(valorRetirada) {
    const rendimento = calcularRendimento();
    const totalDisponivel = investimento.valor + rendimento;

    if (valorRetirada <= 0 || isNaN(valorRetirada)) {
        alert("Digite um valor válido.");
        return;
    }

    if (valorRetirada > totalDisponivel) {
        alert("Valor maior que o total disponível no investimento.");
        return;
    }

    // adiciona no saldo como entrada
    transacoes.push({
        descricao: "Resgate de investimento (CDB)",
        valor: valorRetirada,
        tipo: "entrada",
        categoria: "investimento",
        data: new Date()
    });

    // atualiza investimento
    investimento.valor = totalDisponivel - valorRetirada;

    if (investimento.valor <= 0) {
        investimento.valor = 0;
        investimento.dataInicio = null;
    } else {
        investimento.dataInicio = new Date(); // reinicia contagem
    }

    salvarLocalStorage();
    atualizarInterface();
    modalInvestimento.style.display = "none";
}

function calcularDiasInvestidos() {
    if (!investimento.dataInicio) return 0;

    const agora = new Date();
    const inicio = new Date(investimento.dataInicio);

    const diffMs = agora - inicio;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

// TOGGLE OLHINHO
olhinho.addEventListener("click", () => {
    ocultarSaldos = !ocultarSaldos;
    salvarLocalStorage();
    atualizarInterface();
    olhinho.textContent = ocultarSaldos ? "👁‍🗨" : "👁";
});



//  RESTANTE DO JS 
form.addEventListener("submit", (e) => {
    e.preventDefault();
    const descricao = document.getElementById("descricao").value;
    const valor = Number(document.getElementById("valor").value);
    const tipo = document.getElementById("tipo").value;
    const categoria = document.getElementById("categoria").value;
    const data = new Date();
    transacoes.push({ 
	id: crypto.randomUUID(),
	descricao, 
	valor, 
	tipo, 
	categoria, 
	data 
});
    salvarLocalStorage();
    carregarAnosFiltro();
    atualizarInterface();
    form.reset();
});

[filtroMes, filtroAno, filtroTipo, filtroCategoria].forEach(f => f.addEventListener("change", atualizarInterface));


function atualizarLista(filtradas) {
    lista.innerHTML = "";
    filtradas.forEach((t, index) => {
        const li = document.createElement("li");
        li.classList.add("transacao", t.tipo);
	const dataObj = t.data instanceof Date ? t.data : new Date(t.data);
	const dataFormatada = dataObj.toLocaleDateString("pt-BR");

        li.innerHTML = `
            <span class="descricao">
		${t.descricao} (${t.categoria})<br>
		<small style="opacity:0.6;">${dataFormatada}</small>
	    </span>
            <span class="acoes">
                <span class="valor">
			${t.tipo === "saida" ? "-" : ""}R$ ${t.valor.toFixed(2)}</span>
                <button class="editar" data-id="${t.id}" style="background:none; border:none; color:#4b8bff; cursor:pointer;">✏</button>
                <button class="excluir" data-id="${t.id}" style="background:none; border:none; color:#ff4d4d; cursor:pointer;">🗑</button>
            </span>
        `;
        lista.appendChild(li);
    });
    document.querySelectorAll(".excluir").forEach(btn => {
    btn.addEventListener("click", () => {
        if (!confirm("Tem certeza que deseja excluir esta transação?")) return;

        const id = btn.dataset.id;
        transacoes = transacoes.filter(tr => tr.id !== id);

        salvarLocalStorage();
        atualizarInterface();
    });
});

    document.querySelectorAll(".editar").forEach(btn => {
    btn.addEventListener("click", () => {
        const id = btn.dataset.id;

        const t = transacoes.find(tr => tr.id === id);
        if (!t) return;

        document.getElementById("descricao").value = t.descricao;
        document.getElementById("valor").value = t.valor;
        document.getElementById("categoria").value = t.categoria;
        document.getElementById("tipo").value = t.tipo;

        transacoes = transacoes.filter(tr => tr.id !== id);

        salvarLocalStorage();
        atualizarInterface();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
});

}

function filtrar() {
    let listaFiltrada = [...transacoes];
    if (filtroMes.value !== "") listaFiltrada = listaFiltrada.filter(t => String(t.data.getMonth() + 1).padStart(2, "0") === filtroMes.value);
    if (filtroAno.value !== "") listaFiltrada = listaFiltrada.filter(t => t.data.getFullYear().toString() === filtroAno.value);
    if (filtroTipo.value !== "") listaFiltrada = listaFiltrada.filter(t => t.tipo === filtroTipo.value);
    if (filtroCategoria.value !== "") listaFiltrada = listaFiltrada.filter(t => t.categoria === filtroCategoria.value);
    return listaFiltrada;
}

function atualizarRelatorio(filtradas) {
    let entradas = 0, saidas = 0;

    filtradas.forEach(t => {
        t.tipo === "entrada" ? entradas += t.valor : saidas += t.valor;
    });

    const saldoFinal = entradas - saidas;

    if (ocultarSaldos) {
        document.getElementById("relatorio-entradas").textContent = "R$ ••••";
        document.getElementById("relatorio-saidas").textContent = "R$ ••••";
        document.getElementById("relatorio-saldo").textContent = "R$ ••••";
    } else {
        document.getElementById("relatorio-entradas").textContent = "R$ " + entradas.toFixed(2);
        document.getElementById("relatorio-saidas").textContent = "R$ " + saidas.toFixed(2);
        document.getElementById("relatorio-saldo").textContent = "R$ " + saldoFinal.toFixed(2);
    }
}

function atualizarDashboard(filtradas) {
    let entradas = 0, saidas = 0;
    let categoriasEntrada = { alimentacao: 0, transporte: 0, salario: 0, lazer: 0, saude: 0, outros: 0 };
    let categoriasSaida = { alimentacao: 0, transporte: 0, salario: 0, lazer: 0, saude: 0, outros: 0 };

    filtradas.forEach(t => {
        if (t.tipo === "entrada") {
		entradas += t.valor;
		categoriasEntrada[t.categoria] += t.valor;
	} else {
	     saidas += t.valor;
             categoriasSaida[t.categoria] += t.valor;
        }
    });
    document.getElementById("dash-entradas").textContent = "R$ " + entradas.toFixed(2);
    document.getElementById("dash-saidas").textContent = "R$ " + saidas.toFixed(2);
    document.getElementById("dash-saldo").textContent = ocultarSaldos ? "R$ ••••" : "R$ " + calcularSaldoDashboard().toFixed(2);

    atualizarGraficoPizza(entradas, saidas);
    atualizarGraficoBarras(categoriasEntrada, categoriasSaida);
}

function atualizarGraficoPizza(entradas, saidas) {
    if (graficoPizza) graficoPizza.destroy();
    const ctx = document.getElementById("graficoPizza");
    graficoPizza = new Chart(ctx, {
        type: "pie",
        data: { labels: ["Entradas", "Saídas"], datasets: [{ data: [entradas, saidas], backgroundColor: ['#00ff88', '#ff4d4d'] }] },
        options: { plugins: { legend: { position: 'bottom' } } }
    });
}

function atualizarGraficoBarras(categoriasEntrada, categoriasSaida) {
    if (graficoBarras) graficoBarras.destroy();
    const ctx = document.getElementById("graficoBarras");
    graficoBarras = new Chart(ctx, {
        type: "bar",
        data: { labels: Object.keys(categoriasEntrada), datasets: [{ label: "Entradas", data: Object.values(categoriasEntrada), backgroundColor: '#00ff88' },
	      { label:"Saidas", data: Object.values(categoriasSaida).map(v => -v), backgroundColor: '#ff4d4d' } ]
	},
	options: {
		maintainAspectRatio: false,
		scales: {
			y: {
				beginAtZero: true
			}
		}
	}
    });
}

function atualizarInvestimento() {
    const rendimento = calcularRendimento();
    const dias = calcularDiasInvestidos();

    if (ocultarSaldos) {
        valorInvestidoEl.textContent = "R$ •••• investidos";
        rendimentoInvestimentoEl.textContent = "Rendimento: R$ ••••";
        tempoInvestimentoEl.textContent = "";
    } else {
        valorInvestidoEl.textContent = `R$ ${investimento.valor.toFixed(2)} investidos`;
        rendimentoInvestimentoEl.textContent = `Rendimento: R$ ${rendimento.toFixed(2)}`;
        tempoInvestimentoEl.textContent = `Tempo: ${dias} dia(s)`;
    }
}          


function atualizarInterface() {
    let filtradas = filtrar();
    filtradas.sort((a, b) => b.data - a.data);

    atualizarLista(filtradas);
    atualizarSaldo();
    atualizarRelatorio(filtradas);
    atualizarDashboard(filtradas);
    atualizarInvestimento();
}
atualizarInterface();

// TELA DE TRANSAÇÕES
const cardSaldo = document.getElementById("card-saldo");
const telaPrincipal = document.querySelector(".main-grid");
const telaTransacoes = document.querySelector(".tela-transacoes");
const btnVoltar = document.getElementById("voltar");

cardSaldo.addEventListener("click", () => { telaPrincipal.style.display = "none"; telaTransacoes.style.display = "flex"; });
btnVoltar.addEventListener("click", () => { telaTransacoes.style.display = "none"; telaPrincipal.style.display = "grid"; });

// COFRE MODAL
cardCofre.addEventListener("click", () => { inputCofre.value = ""; erroCofre.style.display = "none"; modalCofre.style.display = "flex"; });
btnFecharCofre.addEventListener("click", () => modalCofre.style.display = "none");

// ADICIONAR/RETIRAR COFRE
btnAdicionarCofre.addEventListener("click", () => {
    const valor = Number(inputCofre.value);
    const disponivel = calcularSaldoDisponivel();
    if (valor <= 0 || isNaN(valor)) { erroCofre.textContent = "Digite um valor válido."; erroCofre.style.display = "block"; return; }
    if (valor > disponivel) { erroCofre.textContent = "Saldo insuficiente."; erroCofre.style.display = "block"; return; }
    saldoCofre += valor;
    salvarLocalStorage(); atualizarInterface(); modalCofre.style.display = "none";
});

btnRetirarCofre.addEventListener("click", () => {
    const valor = Number(inputCofre.value);
    if (valor <= 0 || isNaN(valor)) { erroCofre.textContent = "Digite um valor válido."; erroCofre.style.display = "block"; return; }
    if (valor > saldoCofre) { erroCofre.textContent = "Não há saldo suficiente no cofre."; erroCofre.style.display = "block"; return; }
    saldoCofre -= valor;
    salvarLocalStorage(); atualizarInterface(); modalCofre.style.display = "none";
});

cardInvestimento.addEventListener("click", () => {
    inputInvestimento.value = "";
    modalInvestimento.style.display = "flex";
});

btnCancelarInvestimento.addEventListener("click", () => {
    modalInvestimento.style.display = "none";
});

btnConfirmarInvestimento.addEventListener("click", () => {
    const valor = Number(inputInvestimento.value);
    const taxa = Number(taxaInvestimentoInput.value);
    const tipo = tipoInvestimentoSelect.value;

    if (!valor || valor <= 0) {
        alert("Digite um valor válido.");
        return;
    }

    if (!taxa || taxa <= 0) {
        alert("Digite uma taxa válida.");
        return;
    }

    const saldoDisponivel = calcularSaldoDisponivel();

    if (valor > saldoDisponivel) {
        alert("Saldo insuficiente para investir.");
        return;
    }

    // REGISTRA SAÍDA
    transacoes.push({
        descricao: `Aplicação em investimento (${tipo.toUpperCase()})`,
        valor: valor,
        tipo: "saida",
        categoria: "investimento",
        data: new Date()
    });

    //  APLICA NO INVESTIMENTO
    investimento.valor += valor;
    investimento.taxa = taxa;
    investimento.tipo = tipo;
    investimento.dataInicio = new Date();

    salvarLocalStorage();
    atualizarInterface();
    modalInvestimento.style.display = "none";
});

btnRetirarInvestimento.addEventListener("click", () => {
    const valor = Number(inputInvestimento.value);
    retirarInvestimento(valor);
});