// ===== VARIABLES =====
let transacoes = [];
let editandoId = null;
const STORAGE_KEY = 'bella_finance_transacoes';

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    carregarTransacoes();
    adicionarDadosDemonstracao();
    inicializarGraficos();
    atualizarDashboard();
    renderizarTabela();
    definirDataAtual();
    inicializarClock();
    atualizarSaudacao();
    atualizarResumenMes();
});

// ===== LOCALSTORAGE FUNCTIONS =====
function carregarTransacoes() {
    const dados = localStorage.getItem(STORAGE_KEY);
    transacoes = dados ? JSON.parse(dados) : [];
}

function salvarTransacoesLocalStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transacoes));
}

// ===== CLOCK & GREETING FUNCTIONS =====
function inicializarClock() {
    // Atualizar imediatamente
    atualizarClock();
    
    // Atualizar a cada segundo
    setInterval(() => {
        atualizarClock();
    }, 1000);
}

function atualizarClock() {
    const clockElement = document.getElementById('clockDisplay');
    if (!clockElement) return;
    
    const agora = new Date();
    const horas = String(agora.getHours()).padStart(2, '0');
    const minutos = String(agora.getMinutes()).padStart(2, '0');
    const segundos = String(agora.getSeconds()).padStart(2, '0');
    
    clockElement.textContent = `${horas}:${minutos}:${segundos}`;
}

function atualizarSaudacao() {
    const agora = new Date();
    const hora = agora.getHours();
    let saudacao = '';

    if (hora < 12) {
        saudacao = '🌅 Bom dia';
    } else if (hora < 18) {
        saudacao = '☀️ Boa tarde';
    } else {
        saudacao = '🌙 Boa noite';
    }

    const diaSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const nomeDia = diaSemana[agora.getDay()];
    
    document.getElementById('greetingDisplay').innerHTML = `${saudacao}, <strong>${nomeDia}</strong>!`;
}

function atualizarResumenMes() {
    const mesAtual = new Date().toISOString().substring(0, 7);
    const receitaMes = transacoes
        .filter(t => t.status === 'Pago' && t.data.substring(0, 7) === mesAtual)
        .reduce((acc, t) => acc + t.valor, 0);
    
    document.getElementById('monthSummary').textContent = `R$ ${receitaMes.toFixed(2).replace('.', ',')}`;
}

// ===== MODAL FUNCTIONS =====
function abrirModal() {
    editandoId = null;
    document.getElementById('modalTitle').textContent = 'Adicionar Transação';
    document.getElementById('formTransacao').reset();
    definirDataAtual();
    document.getElementById('modal').classList.add('active');
}

function fecharModal() {
    document.getElementById('modal').classList.remove('active');
    editandoId = null;
}

function abrirModalEdicao(id) {
    editandoId = id;
    const transacao = transacoes.find(t => t.id === id);
    
    if (transacao) {
        document.getElementById('modalTitle').textContent = 'Editar Transação';
        document.getElementById('cliente').value = transacao.cliente;
        document.getElementById('servico').value = transacao.servico;
        document.getElementById('valor').value = transacao.valor;
        document.getElementById('pagamento').value = transacao.pagamento;
        document.getElementById('status').value = transacao.status;
        document.getElementById('data').value = transacao.data;
        document.getElementById('observacao').value = transacao.observacao;
        document.getElementById('modal').classList.add('active');
    }
}

// ===== FORM FUNCTIONS =====
function definirDataAtual() {
    const data = new Date().toISOString().split('T')[0];
    document.getElementById('data').value = data;
}

function salvarTransacao(event) {
    event.preventDefault();

    const transacao = {
        id: editandoId || Date.now(),
        cliente: document.getElementById('cliente').value,
        servico: document.getElementById('servico').value,
        valor: parseFloat(document.getElementById('valor').value),
        pagamento: document.getElementById('pagamento').value,
        status: document.getElementById('status').value,
        data: document.getElementById('data').value,
        observacao: document.getElementById('observacao').value
    };

    if (editandoId) {
        const index = transacoes.findIndex(t => t.id === editandoId);
        if (index !== -1) {
            transacoes[index] = transacao;
        }
    } else {
        transacoes.push(transacao);
    }

    salvarTransacoesLocalStorage();
    atualizarDashboard();
    renderizarTabela();
    fecharModal();
    atualizarResumenMes();
    mostrarNotificacao('Transação salva com sucesso!');
}

function deletarTransacao(id) {
    if (confirm('Tem certeza que deseja deletar esta transação?')) {
        transacoes = transacoes.filter(t => t.id !== id);
        salvarTransacoesLocalStorage();
        atualizarDashboard();
        renderizarTabela();
        atualizarResumenMes();
        mostrarNotificacao('Transação deletada com sucesso!');
    }
}

// ===== TABLE RENDERING =====
function renderizarTabela(transacoesParaRender = transacoes) {
    const tbody = document.getElementById('tableBody');
    
    if (transacoesParaRender.length === 0) {
        tbody.innerHTML = '<tr class="empty-row"><td colspan="7">Nenhuma transação registrada</td></tr>';
        return;
    }

    // Ordenar por data descendente
    const transacoesOrdenadas = [...transacoesParaRender].sort((a, b) => 
        new Date(b.data) - new Date(a.data)
    );

    tbody.innerHTML = transacoesOrdenadas.map((t, index) => `
        <tr style="animation: fadeInUp 0.4s ease-out ${index * 0.05}s both;">
            <td><strong>${t.cliente}</strong></td>
            <td>${t.servico}</td>
            <td>R$ ${t.valor.toFixed(2).replace('.', ',')}</td>
            <td>${t.pagamento}</td>
            <td>
                <span class="status-badge status-${t.status.toLowerCase()}">
                    ${getStatusEmoji(t.status)} ${t.status}
                </span>
            </td>
            <td>${formatarData(t.data)}</td>
            <td>
                <div class="actions">
                    <button class="btn-action btn-edit" onclick="abrirModalEdicao(${t.id})" title="Editar">✎</button>
                    <button class="btn-action btn-delete" onclick="deletarTransacao(${t.id})" title="Deletar">✕</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getStatusEmoji(status) {
    const emojis = {
        'Pago': '✅',
        'Pendente': '⏳',
        'Cancelado': '❌'
    };
    return emojis[status] || '';
}

function formatarData(data) {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
}

// ===== FILTERING FUNCTIONS =====
function filtrarTabela() {
    const busca = document.getElementById('searchInput').value.toLowerCase();
    const status = document.getElementById('filterStatus').value;
    const mes = document.getElementById('filterMes').value;

    let transacoesFiltradas = transacoes.filter(t => {
        const matchBusca = t.cliente.toLowerCase().includes(busca) || 
                          t.servico.toLowerCase().includes(busca);
        const matchStatus = !status || t.status === status;
        const matchMes = !mes || t.data.substring(0, 7) === mes;

        return matchBusca && matchStatus && matchMes;
    });

    renderizarTabela(transacoesFiltradas);
}

// ===== DASHBOARD FUNCTIONS =====
function atualizarDashboard() {
    // Calcular métricas
    const receitaTotal = transacoes
        .filter(t => t.status === 'Pago')
        .reduce((acc, t) => acc + t.valor, 0);

    const pendentes = transacoes
        .filter(t => t.status === 'Pendente')
        .reduce((acc, t) => acc + t.valor, 0);

    const pagos = transacoes
        .filter(t => t.status === 'Pago')
        .reduce((acc, t) => acc + t.valor, 0);

    const qtdPagos = transacoes.filter(t => t.status === 'Pago').length;
    const qtdPendentes = transacoes.filter(t => t.status === 'Pendente').length;
    const qtdClientes = new Set(transacoes.map(t => t.cliente)).size;

    const ticketMedio = qtdPagos > 0 ? pagos / qtdPagos : 0;

    // Armazenar valores para animação
    window.dashboardValores = {
        receitaTotal,
        pendentes,
        pagos,
        qtdPendentes,
        qtdPagos,
        ticketMedio,
        qtdClientes
    };

    // Animar valores dos cards
    animarValoresCards();

    // Atualizar gráficos
    atualizarGraficos();
}

// ===== CARD ANIMATION FUNCTION =====
function animarValoresCards() {
    const duracao = 1200; // 1.2 segundos
    const inicio = Date.now();

    const valores = window.dashboardValores || {
        receitaTotal: 0,
        pendentes: 0,
        pagos: 0,
        qtdPendentes: 0,
        qtdPagos: 0,
        ticketMedio: 0,
        qtdClientes: 0
    };

    function animar() {
        const agora = Date.now();
        const progresso = Math.min((agora - inicio) / duracao, 1);

        // Easing function (ease-out)
        const easeProgresso = 1 - Math.pow(1 - progresso, 3);

        // Animar valores monetários
        const receitaTotalAnimado = Math.round(valores.receitaTotal * easeProgresso * 100) / 100;
        const pendentesAnimado = Math.round(valores.pendentes * easeProgresso * 100) / 100;
        const pagosAnimado = Math.round(valores.pagos * easeProgresso * 100) / 100;
        const ticketMedioAnimado = Math.round(valores.ticketMedio * easeProgresso * 100) / 100;

        // Animar quantidades
        const qtdPendentesAnimado = Math.round(valores.qtdPendentes * easeProgresso);
        const qtdPagosAnimado = Math.round(valores.qtdPagos * easeProgresso);
        const qtdClientesAnimado = Math.round(valores.qtdClientes * easeProgresso);

        // Atualizar elementos
        const elem = document.getElementById('receitaTotal');
        if (elem) elem.textContent = `R$ ${receitaTotalAnimado.toFixed(2).replace('.', ',')}`;

        const elem2 = document.getElementById('pendentes');
        if (elem2) elem2.textContent = `R$ ${pendentesAnimado.toFixed(2).replace('.', ',')}`;

        const elem3 = document.getElementById('qtdPendentes');
        if (elem3) elem3.textContent = `${qtdPendentesAnimado} cobranças`;

        const elem4 = document.getElementById('pagos');
        if (elem4) elem4.textContent = `R$ ${pagosAnimado.toFixed(2).replace('.', ',')}`;

        const elem5 = document.getElementById('qtdPagos');
        if (elem5) elem5.textContent = `${qtdPagosAnimado} recebimentos`;

        const elem6 = document.getElementById('ticketMedio');
        if (elem6) elem6.textContent = `R$ ${ticketMedioAnimado.toFixed(2).replace('.', ',')}`;

        const elem7 = document.getElementById('qtdClientes');
        if (elem7) elem7.textContent = `${qtdClientesAnimado} clientes`;

        if (progresso < 1) {
            requestAnimationFrame(animar);
        }
    }

    animar();
}

// ===== CHARTS FUNCTIONS =====
let chartStatus, chartMensal;

function inicializarGraficos() {
    const ctxStatus = document.getElementById('chartStatus').getContext('2d');
    const ctxMensal = document.getElementById('chartMensal').getContext('2d');

    chartStatus = new Chart(ctxStatus, {
        type: 'doughnut',
        data: {
            labels: ['Pago', 'Pendente', 'Cancelado'],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderColor: [
                    '#10B981',
                    '#F59E0B',
                    '#EF4444'
                ],
                borderWidth: 2,
                hoverOffset: 15,
                shadowColor: 'rgba(0, 0, 0, 0.3)',
                shadowBlur: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#D1D5DB',
                        font: { size: 12, weight: 600 },
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                }
            }
        }
    });

    chartMensal = new Chart(ctxMensal, {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Receita (R$)',
                data: [],
                backgroundColor: 'rgba(124, 58, 237, 0.8)',
                borderColor: '#7C3AED',
                borderWidth: 2,
                borderRadius: 8,
                hoverBackgroundColor: 'rgba(236, 72, 153, 0.8)',
                hoverBorderColor: '#EC4899',
                shadowColor: 'rgba(124, 58, 237, 0.3)',
                shadowBlur: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#D1D5DB',
                        font: { size: 12, weight: 600 }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#9CA3AF',
                        callback: function(value) {
                            return 'R$ ' + value.toFixed(0);
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.08)',
                        drawBorder: false
                    }
                },
                x: {
                    ticks: {
                        color: '#9CA3AF'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });

    atualizarGraficos();
}

function atualizarGraficos() {
    // Proteção: verificar se os gráficos foram inicializados
    if (!chartStatus || !chartMensal) return;
    
    // Atualizar gráfico de status
    const countPago = transacoes.filter(t => t.status === 'Pago').length;
    const countPendente = transacoes.filter(t => t.status === 'Pendente').length;
    const countCancelado = transacoes.filter(t => t.status === 'Cancelado').length;

    chartStatus.data.datasets[0].data = [countPago, countPendente, countCancelado];
    chartStatus.update();

    // Atualizar gráfico mensal
    const dadosMensais = agruparPorMes();
    const meses = Object.keys(dadosMensais).sort();
    const valores = meses.map(mes => dadosMensais[mes]);

    chartMensal.data.labels = meses.map(mes => {
        const [ano, mês] = mes.split('-');
        const nomeMes = new Date(ano, mês - 1).toLocaleString('pt-BR', { month: 'short', year: 'numeric' });
        return nomeMes;
    });
    chartMensal.data.datasets[0].data = valores;
    chartMensal.update();
}

function agruparPorMes() {
    const dados = {};
    
    transacoes.filter(t => t.status === 'Pago').forEach(t => {
        const mes = t.data.substring(0, 7);
        dados[mes] = (dados[mes] || 0) + t.valor;
    });

    return dados;
}

// ===== RELATÓRIO FUNCTIONS =====
function abrirRelatorio() {
    const mes = new Date().toISOString().substring(0, 7);
    const transacoesMes = transacoes.filter(t => t.data.substring(0, 7) === mes);

    let html = `<div class="relatorio-header" style="margin-bottom: 24px;">
        <h3 style="color: var(--color-white); margin-bottom: 8px;">Relatório de ${new Date(mes + '-01').toLocaleString('pt-BR', { month: 'long', year: 'numeric' }).toUpperCase()}</h3>
        <p style="color: var(--color-gray-500); font-size: 12px;">Resumo financeiro do mês</p>
    </div>`;

    if (transacoesMes.length === 0) {
        html += '<p style="text-align: center; color: #9CA3AF; padding: 40px 0;">Nenhuma transação neste mês</p>';
    } else {
        const totalPago = transacoesMes
            .filter(t => t.status === 'Pago')
            .reduce((acc, t) => acc + t.valor, 0);

        const totalPendente = transacoesMes
            .filter(t => t.status === 'Pendente')
            .reduce((acc, t) => acc + t.valor, 0);

        const totalCancelado = transacoesMes
            .filter(t => t.status === 'Cancelado')
            .reduce((acc, t) => acc + t.valor, 0);

        html += `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: 24px;">
                <div class="relatorio-item">
                    <h4 style="color: #10B981; margin-bottom: 4px;">💰 Total Pago</h4>
                    <p style="font-size: 18px; font-weight: 700; color: #10B981;">R$ ${totalPago.toFixed(2).replace('.', ',')}</p>
                </div>
                <div class="relatorio-item">
                    <h4 style="color: #F59E0B; margin-bottom: 4px;">⏳ Pendente</h4>
                    <p style="font-size: 18px; font-weight: 700; color: #F59E0B;">R$ ${totalPendente.toFixed(2).replace('.', ',')}</p>
                </div>
                <div class="relatorio-item">
                    <h4 style="color: #EF4444; margin-bottom: 4px;">❌ Cancelado</h4>
                    <p style="font-size: 18px; font-weight: 700; color: #EF4444;">R$ ${totalCancelado.toFixed(2).replace('.', ',')}</p>
                </div>
            </div>

            <h4 style="color: #D1D5DB; margin-bottom: 16px; font-weight: 600; text-transform: uppercase; font-size: 12px; letter-spacing: 1px;">Transações do Mês:</h4>
        `;

        transacoesMes
            .sort((a, b) => new Date(b.data) - new Date(a.data))
            .forEach((t, index) => {
                html += `
                    <div class="relatorio-item" style="animation: fadeInUp 0.4s ease-out ${index * 0.05}s both;">
                        <h4 style="color: var(--color-white); margin-bottom: 8px; font-weight: 600;">${t.cliente}</h4>
                        <p style="margin: 4px 0;"><strong style="color: var(--color-cyan);">${t.servico}</strong> - <strong style="color: #10B981;">R$ ${t.valor.toFixed(2).replace('.', ',')}</strong></p>
                        <p style="color: var(--color-gray-500); font-size: 12px; margin: 4px 0;">
                            ${t.pagamento} • ${formatarData(t.data)} • <span class="status-badge status-${t.status.toLowerCase()}">${getStatusEmoji(t.status)} ${t.status}</span>
                        </p>
                        ${t.observacao ? `<p style="color: var(--color-gray-400); font-style: italic; font-size: 12px; margin-top: 4px;">📝 ${t.observacao}</p>` : ''}
                    </div>
                `;
            });
    }

    document.getElementById('relatorioConteudo').innerHTML = html;
    document.getElementById('relatorioModal').classList.add('active');
}

function fecharRelatorio() {
    document.getElementById('relatorioModal').classList.remove('active');
}

// ===== EXPORT FUNCTIONS =====
function exportarRelatorio() {
    if (transacoes.length === 0) {
        alert('Nenhuma transação para exportar');
        return;
    }

    let csv = 'Cliente,Serviço,Valor,Pagamento,Status,Data,Observação\n';

    transacoes.forEach(t => {
        csv += `"${t.cliente}","${t.servico}","${t.valor}","${t.pagamento}","${t.status}","${t.data}","${t.observacao}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `bella-finance-relatorio-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    mostrarNotificacao('Relatório exportado com sucesso!');
}

// ===== NOTIFICATION FUNCTION =====
function mostrarNotificacao(mensagem) {
    // Criar elemento de notificação
    const notif = document.createElement('div');
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #7C3AED, #EC4899);
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 10px 40px rgba(124, 58, 237, 0.4), 0 0 30px rgba(236, 72, 153, 0.3);
        font-weight: 600;
        z-index: 2000;
        animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        border: 1px solid rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
    `;
    notif.textContent = mensagem;
    document.body.appendChild(notif);

    // Remover após 3 segundos
    setTimeout(() => {
        notif.style.animation = 'slideOut 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

// ===== ANIMATIONS =====
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        fecharModal();
        fecharRelatorio();
    }
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        abrirModal();
    }
});

// ===== DEMO DATA FUNCTIONS =====
function adicionarDadosDemonstracao() {
    // Apenas adiciona dados se for a primeira execução
    if (transacoes.length === 0 && !localStorage.getItem('bella_finance_initialized')) {
        const hoje = new Date();
        const mesAtual = hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0');
        
        const dadosDemonstracao = [
            // Dados de hoje
            {
                id: Date.now() + 1,
                cliente: 'Fernanda Lima',
                servico: 'Design de sobrancelha',
                valor: 65.00,
                pagamento: 'PIX',
                status: 'Pago',
                data: `${mesAtual}-28`,
                observacao: 'Cliente nova - referência da Maria'
            },
            {
                id: Date.now() + 2,
                cliente: 'Carolina Mendez',
                servico: 'Manicure gel',
                valor: 95.00,
                pagamento: 'Crédito',
                status: 'Pago',
                data: `${mesAtual}-28`,
                observacao: 'Frequente - segunda semana'
            },
            // Dados de ontem
            {
                id: Date.now() + 3,
                cliente: 'Patricia Alves',
                servico: 'Limpeza de pele profunda',
                valor: 150.00,
                pagamento: 'Débito',
                status: 'Pago',
                data: `${mesAtual}-27`,
                observacao: 'Pacote de 3 sessões'
            },
            {
                id: Date.now() + 4,
                cliente: 'Isabela Costa',
                servico: 'Pedicure decorado',
                valor: 85.00,
                pagamento: 'Dinheiro',
                status: 'Pendente',
                data: `${mesAtual}-27`,
                observacao: 'Descontar 10% na próxima'
            },
            // Dados de alguns dias atrás
            {
                id: Date.now() + 5,
                cliente: 'Márcia Santos',
                servico: 'Micropigmentação de sobrancelha',
                valor: 250.00,
                pagamento: 'Crédito',
                status: 'Pago',
                data: `${mesAtual}-26`,
                observacao: 'Agendar retoque em 4 semanas'
            },
            {
                id: Date.now() + 6,
                cliente: 'Juliana Rocha',
                servico: 'Peeling químico',
                valor: 180.00,
                pagamento: 'PIX',
                status: 'Pago',
                data: `${mesAtual}-25`,
                observacao: 'Cliente premium'
            },
            {
                id: Date.now() + 7,
                cliente: 'Beatriz Ferreira',
                servico: 'Manicure + Pedicure',
                valor: 140.00,
                pagamento: 'Dinheiro',
                status: 'Cancelado',
                data: `${mesAtual}-25`,
                observacao: 'Cliente cancelou - emergência'
            },
            {
                id: Date.now() + 8,
                cliente: 'Renata Silva',
                servico: 'Hidratação capilar',
                valor: 110.00,
                pagamento: 'Débito',
                status: 'Pago',
                data: `${mesAtual}-24`,
                observacao: 'Usar shampoo neutro'
            },
            {
                id: Date.now() + 9,
                cliente: 'Camila Oliveira',
                servico: 'Laminação de cílios',
                valor: 95.00,
                pagamento: 'PIX',
                status: 'Pago',
                data: `${mesAtual}-23`,
                observacao: 'Próximo agendamento em 30 dias'
            },
            {
                id: Date.now() + 10,
                cliente: 'Larissa Martins',
                servico: 'Alisamento progressivo',
                valor: 180.00,
                pagamento: 'Crédito',
                status: 'Pago',
                data: `${mesAtual}-22`,
                observacao: 'Fio louro - cuidado extra'
            },
            {
                id: Date.now() + 11,
                cliente: 'Giovana Costa',
                servico: 'Drenagem linfática',
                valor: 120.00,
                pagamento: 'Débito',
                status: 'Pendente',
                data: `${mesAtual}-21`,
                observacao: 'Chamar hoje para confirmar'
            },
            {
                id: Date.now() + 12,
                cliente: 'Sophia Dias',
                servico: 'Depilação a laser',
                valor: 200.00,
                pagamento: 'PIX',
                status: 'Pago',
                data: `${mesAtual}-20`,
                observacao: 'Sessão 3 de 6 - agendada'
            },
            {
                id: Date.now() + 13,
                cliente: 'Viviane Santos',
                servico: 'Escova progressiva',
                valor: 140.00,
                pagamento: 'Dinheiro',
                status: 'Pago',
                data: `${mesAtual}-19`,
                observacao: 'Cliente satisfeita'
            },
            {
                id: Date.now() + 14,
                cliente: 'Adriana Gomes',
                servico: 'Massagem relaxante',
                valor: 130.00,
                pagamento: 'Crédito',
                status: 'Pago',
                data: `${mesAtual}-18`,
                observacao: 'Próximo: semana que vem'
            },
            {
                id: Date.now() + 15,
                cliente: 'Fernanda Lima',
                servico: 'Terapia capilar',
                valor: 95.00,
                pagamento: 'PIX',
                status: 'Pago',
                data: `${mesAtual}-17`,
                observacao: 'Segunda sessão'
            }
        ];
        
        transacoes = dadosDemonstracao;
        salvarTransacoesLocalStorage();
        
        // Marca como inicializado
        localStorage.setItem('bella_finance_initialized', 'true');
    }
}
