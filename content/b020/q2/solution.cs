using System;
using Unit4.CollectionsLib;

public class Program
{
    public static int BigNumber(Node<Queue<int>> lst)
    {
        int max = ToNumber(lst.GetValue());
        for (Node<Queue<int>> p = lst.GetNext(); p != null; p = p.GetNext())
        {
            int x = ToNumber(p.GetValue());
            if (x > max) max = x;
        }
        return max;
    }

    // ---- Given: do not change anything below this line ----

    // Part 1 (given): the number that the number queue q stands for (q is emptied)
    public static int ToNumber(Queue<int> q)
    {
        int num = 0, place = 1;                              // place: 1, 10, 100, ...
        while (!q.IsEmpty())
        {
            num += q.Remove() * place;                       // the head is the units digit
            place *= 10;
        }
        return num;
    }

    // Do not change Main: it reads the test, calls your method and prints the result.
    public static void Main()
    {
        Node<Queue<int>> lst = TestIO.ReadQueueChain();
        Console.Write(BigNumber(lst));
    }
}

// Reads the test's input and writes values the way the examples show them.
static class TestIO
{
    static string[] words;
    static int pos;

    public static int ReadInt()
    {
        if (words == null) words = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        return int.Parse(words[pos++]);
    }

    // n, then the n values of the chain from its first node (n = 0 is an empty chain: null)
    public static Node<int> ReadChain()
    {
        int n = ReadInt();
        Node<int> first = null, last = null;
        for (int i = 0; i < n; i++)
        {
            Node<int> node = new Node<int>(ReadInt());
            if (first == null) first = node;
            else last.SetNext(node);
            last = node;
        }
        return first;
    }

    // n, then the n values of the queue from its head to its tail
    public static Queue<int> ReadQueue()
    {
        int n = ReadInt();
        Queue<int> q = new Queue<int>();
        for (int i = 0; i < n; i++) q.Insert(ReadInt());
        return q;
    }

    // m, then m number queues (each: n, then its n digits from the head), from the first node of the chain
    public static Node<Queue<int>> ReadQueueChain()
    {
        int m = ReadInt();
        Node<Queue<int>> first = null, last = null;
        for (int i = 0; i < m; i++)
        {
            Node<Queue<int>> node = new Node<Queue<int>>(ReadQueue());
            if (first == null) first = node;
            else last.SetNext(node);
            last = node;
        }
        return first;
    }

    public static string Show(bool b) { return b ? "true" : "false"; }

    // 4 -> 9 -> 1 -> null
    public static string Show(Node<int> lst)
    {
        System.Text.StringBuilder s = new System.Text.StringBuilder();
        for (int i = 0; lst != null; i++, lst = lst.GetNext())
        {
            if (i == 100000) return s + "... (the chain never ends: is there a cycle?)";
            s.Append(lst.GetValue()).Append(" -> ");
        }
        return s.Append("null").ToString();
    }

    // [5, 11, 6] from the head to the tail; the queue is left as it was
    public static string Show(Queue<int> q)
    {
        Queue<int> temp = new Queue<int>();
        System.Text.StringBuilder s = new System.Text.StringBuilder("[");
        while (!q.IsEmpty())
        {
            int x = q.Remove();
            if (!temp.IsEmpty()) s.Append(", ");
            s.Append(x);
            temp.Insert(x);
        }
        while (!temp.IsEmpty()) q.Insert(temp.Remove());
        return s.Append("]").ToString();
    }
}
