# simulacao-lab-fap

Primeiro Faça a criação de uma repositório no github e clone o repositório no seu local.

Depois siga esse passo a passo:

- Crie uma nova branch para a funcionalidade ('feature/login') a partir da branch principal com o comando `git checkout -b feature/login`, isolando o desenvolvimento da nova funcionalidade do código principal.
- Modifique o arquivo `auth.js` com as alterações necessárias e salve, implementando a lógica da nova funcionalidade (ex: autenticação JWT).
- Prepare as alterações para serem incluídas no próximo commit utilizando `git add auth.js`, selecionando o arquivo específico para o snapshot.
- Registre as alterações em um snapshot no histórico do repositório local com o comando `git commit -m "Implementa autenticação JWT"`, fornecendo uma mensagem clara que descreva a mudança.
- Envie a nova branch ('feature/login') e suas alterações para o repositório remoto no servidor com `git push origin feature/login`, tornando o trabalho disponível para outros colaboradores e para revisão.
- Na plataforma remota (GitHub), abra um Pull Request (ou Merge Request) da branch `feature/login` para a branch `main`, solicitando que suas alterações sejam revisadas e integradas ao código principal do projeto.
