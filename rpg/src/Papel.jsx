export function Escolher(){
 return <><h1 style={{textAlign:'center'}}>Como você vai jogar?</h1>
  <div className="papeis"><a href="#/mestre">Mestre</a><a href="#/jogador">Jogador</a></div></>;
}
export function Painel({nome}){
 return <><h1>Painel do {nome}</h1><p>Este painel ainda está vazio. Descreva no chat o que ele deve ter.</p><a href="#/escolher">Voltar à escolha</a></>;
}
